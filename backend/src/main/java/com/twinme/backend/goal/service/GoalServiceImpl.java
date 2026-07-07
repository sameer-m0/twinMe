package com.twinme.backend.goal.service;

import com.twinme.backend.auth.domain.User;
import com.twinme.backend.common.exception.ApiException;
import com.twinme.backend.goal.domain.Goal;
import com.twinme.backend.goal.domain.GoalMilestone;
import com.twinme.backend.goal.domain.GoalStatus;
import com.twinme.backend.goal.dto.CreateGoalRequest;
import com.twinme.backend.goal.dto.GoalDto;
import com.twinme.backend.goal.dto.GoalMilestoneDto;
import com.twinme.backend.goal.dto.UpdateGoalRequest;
import com.twinme.backend.goal.mapper.GoalMapper;
import com.twinme.backend.goal.repository.GoalMilestoneRepository;
import com.twinme.backend.goal.repository.GoalRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class GoalServiceImpl implements GoalService {

    private final GoalRepository goalRepository;
    private final GoalMilestoneRepository milestoneRepository;
    private final GoalMapper goalMapper;

    @Override
    @Transactional
    public List<GoalDto> getGoals(UUID userId) {
        List<Goal> goals = goalRepository.findByUserId(userId);
        
        // Recalculate prediction dates on load to keep them accurate relative to current time
        for (Goal goal : goals) {
            calculateAndSavePrediction(goal);
        }
        
        List<Goal> savedGoals = goalRepository.saveAll(goals);
        return savedGoals.stream()
                .map(goalMapper::goalToGoalDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public GoalDto getGoalById(UUID goalId, UUID userId) {
        Goal goal = getGoalEntity(goalId, userId);
        calculateAndSavePrediction(goal);
        Goal savedGoal = goalRepository.save(goal);
        return goalMapper.goalToGoalDto(savedGoal);
    }

    @Override
    @Transactional
    public GoalDto createGoal(CreateGoalRequest request, User user) {
        GoalStatus status = GoalStatus.IN_PROGRESS;
        if (request.getStatus() != null && !request.getStatus().isEmpty()) {
            try {
                status = GoalStatus.valueOf(request.getStatus().toUpperCase());
            } catch (IllegalArgumentException e) {
                throw new ApiException("Invalid goal status: " + request.getStatus(), HttpStatus.BAD_REQUEST);
            }
        }

        Goal goal = Goal.builder()
                .user(user)
                .title(request.getTitle())
                .description(request.getDescription())
                .targetDate(request.getTargetDate())
                .status(status)
                .build();

        // Save goal first to set ID and createdAt
        goal = goalRepository.save(goal);

        if (request.getMilestones() != null && !request.getMilestones().isEmpty()) {
            List<GoalMilestone> milestones = new ArrayList<>();
            for (var mr : request.getMilestones()) {
                GoalMilestone milestone = GoalMilestone.builder()
                        .goal(goal)
                        .title(mr.getTitle())
                        .description(mr.getDescription())
                        .targetDate(mr.getTargetDate())
                        .isCompleted(false)
                        .build();
                milestones.add(milestone);
            }
            goal.setMilestones(milestones);
            goal = goalRepository.save(goal);
        }

        calculateAndSavePrediction(goal);
        goal = goalRepository.save(goal);

        return goalMapper.goalToGoalDto(goal);
    }

    @Override
    @Transactional
    public GoalDto updateGoal(UUID goalId, UpdateGoalRequest request, UUID userId) {
        Goal goal = getGoalEntity(goalId, userId);

        GoalStatus status;
        try {
            status = GoalStatus.valueOf(request.getStatus().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new ApiException("Invalid goal status: " + request.getStatus(), HttpStatus.BAD_REQUEST);
        }

        goal.setTitle(request.getTitle());
        goal.setDescription(request.getDescription());
        goal.setTargetDate(request.getTargetDate());
        goal.setStatus(status);

        // Update milestones list
        if (request.getMilestones() != null) {
            List<GoalMilestone> currentMilestones = goal.getMilestones();
            List<GoalMilestone> updatedMilestones = new ArrayList<>();

            for (var mr : request.getMilestones()) {
                // Try to find matching milestone by title to preserve progress
                GoalMilestone existing = currentMilestones.stream()
                        .filter(m -> m.getTitle().equalsIgnoreCase(mr.getTitle()))
                        .findFirst()
                        .orElse(null);

                if (existing != null) {
                    existing.setDescription(mr.getDescription());
                    existing.setTargetDate(mr.getTargetDate());
                    updatedMilestones.add(existing);
                } else {
                    GoalMilestone newMilestone = GoalMilestone.builder()
                            .goal(goal)
                            .title(mr.getTitle())
                            .description(mr.getDescription())
                            .targetDate(mr.getTargetDate())
                            .isCompleted(false)
                            .build();
                    updatedMilestones.add(newMilestone);
                }
            }

            // Remove orphaned milestones and set new list
            currentMilestones.clear();
            currentMilestones.addAll(updatedMilestones);
        }

        calculateAndSavePrediction(goal);
        Goal savedGoal = goalRepository.save(goal);
        return goalMapper.goalToGoalDto(savedGoal);
    }

    @Override
    @Transactional
    public void deleteGoal(UUID goalId, UUID userId) {
        Goal goal = getGoalEntity(goalId, userId);
        goalRepository.delete(goal);
    }

    @Override
    @Transactional
    public GoalMilestoneDto toggleMilestone(UUID milestoneId, UUID userId) {
        GoalMilestone milestone = milestoneRepository.findById(milestoneId)
                .orElseThrow(() -> new ApiException("Milestone not found with ID: " + milestoneId, HttpStatus.NOT_FOUND));

        Goal goal = milestone.getGoal();
        if (!goal.getUser().getId().equals(userId)) {
            throw new ApiException("Access denied to milestone with ID: " + milestoneId, HttpStatus.FORBIDDEN);
        }

        boolean nextCompleted = !milestone.isCompleted();
        milestone.setCompleted(nextCompleted);
        milestone.setCompletedAt(nextCompleted ? LocalDateTime.now() : null);
        milestone = milestoneRepository.save(milestone);

        // Recalculate prediction dates on parent goal
        calculateAndSavePrediction(goal);
        goalRepository.save(goal);

        return goalMapper.milestoneToMilestoneDto(milestone);
    }

    private Goal getGoalEntity(UUID goalId, UUID userId) {
        Goal goal = goalRepository.findById(goalId)
                .orElseThrow(() -> new ApiException("Goal not found with ID: " + goalId, HttpStatus.NOT_FOUND));
        if (!goal.getUser().getId().equals(userId)) {
            throw new ApiException("Access denied to goal with ID: " + goalId, HttpStatus.FORBIDDEN);
        }
        return goal;
    }

    private void calculateAndSavePrediction(Goal goal) {
        List<GoalMilestone> milestones = goal.getMilestones();
        if (milestones == null || milestones.isEmpty()) {
            goal.setPredictionCompletionDate(null);
            return;
        }

        long total = milestones.size();
        long completed = milestones.stream().filter(GoalMilestone::isCompleted).count();

        if (completed == 0) {
            goal.setPredictionCompletionDate(null);
        } else if (completed == total) {
            // All milestones completed, project completion date as the latest completed_at timestamp
            LocalDateTime latestCompleted = milestones.stream()
                    .map(GoalMilestone::getCompletedAt)
                    .filter(Objects::nonNull)
                    .max(LocalDateTime::compareTo)
                    .orElse(LocalDateTime.now());
            goal.setPredictionCompletionDate(latestCompleted);
        } else {
            LocalDateTime createdAt = goal.getCreatedAt();
            if (createdAt == null) {
                createdAt = LocalDateTime.now().minusMinutes(5); // newly created goal fallback
            }

            double secondsElapsed = ChronoUnit.SECONDS.between(createdAt, LocalDateTime.now());
            if (secondsElapsed <= 10) {
                secondsElapsed = 10; // Prevent divide by near-zero issues
            }

            double completionRatePerSecond = (double) completed / secondsElapsed;
            double remainingMilestones = total - completed;
            double secondsRemaining = remainingMilestones / completionRatePerSecond;

            LocalDateTime projectedDate = LocalDateTime.now().plusSeconds((long) Math.ceil(secondsRemaining));
            goal.setPredictionCompletionDate(projectedDate);
        }
    }
}

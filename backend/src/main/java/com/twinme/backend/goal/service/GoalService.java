package com.twinme.backend.goal.service;

import com.twinme.backend.auth.domain.User;
import com.twinme.backend.goal.dto.CreateGoalRequest;
import com.twinme.backend.goal.dto.GoalDto;
import com.twinme.backend.goal.dto.GoalMilestoneDto;
import com.twinme.backend.goal.dto.UpdateGoalRequest;

import java.util.List;
import java.util.UUID;

public interface GoalService {
    List<GoalDto> getGoals(UUID userId);
    GoalDto getGoalById(UUID goalId, UUID userId);
    GoalDto createGoal(CreateGoalRequest request, User user);
    GoalDto updateGoal(UUID goalId, UpdateGoalRequest request, UUID userId);
    void deleteGoal(UUID goalId, UUID userId);
    GoalMilestoneDto toggleMilestone(UUID milestoneId, UUID userId);
}

package com.twinme.backend.goal.controller;

import com.twinme.backend.auth.domain.User;
import com.twinme.backend.goal.dto.CreateGoalRequest;
import com.twinme.backend.goal.dto.GoalDto;
import com.twinme.backend.goal.dto.GoalMilestoneDto;
import com.twinme.backend.goal.dto.UpdateGoalRequest;
import com.twinme.backend.goal.service.GoalService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/goals")
@RequiredArgsConstructor
public class GoalController {

    private final GoalService goalService;

    @GetMapping
    public ResponseEntity<List<GoalDto>> getGoals(@AuthenticationPrincipal User currentUser) {
        List<GoalDto> goals = goalService.getGoals(currentUser.getId());
        return ResponseEntity.ok(goals);
    }

    @GetMapping("/{id}")
    public ResponseEntity<GoalDto> getGoalById(
            @AuthenticationPrincipal User currentUser,
            @PathVariable UUID id) {
        
        GoalDto goal = goalService.getGoalById(id, currentUser.getId());
        return ResponseEntity.ok(goal);
    }

    @PostMapping
    public ResponseEntity<GoalDto> createGoal(
            @AuthenticationPrincipal User currentUser,
            @Valid @RequestBody CreateGoalRequest request) {
        
        GoalDto createdGoal = goalService.createGoal(request, currentUser);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdGoal);
    }

    @PutMapping("/{id}")
    public ResponseEntity<GoalDto> updateGoal(
            @AuthenticationPrincipal User currentUser,
            @PathVariable UUID id,
            @Valid @RequestBody UpdateGoalRequest request) {
        
        GoalDto updatedGoal = goalService.updateGoal(id, request, currentUser.getId());
        return ResponseEntity.ok(updatedGoal);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteGoal(
            @AuthenticationPrincipal User currentUser,
            @PathVariable UUID id) {
        
        goalService.deleteGoal(id, currentUser.getId());
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/milestones/{milestoneId}")
    public ResponseEntity<GoalMilestoneDto> toggleMilestone(
            @AuthenticationPrincipal User currentUser,
            @PathVariable UUID milestoneId) {
        
        GoalMilestoneDto updatedMilestone = goalService.toggleMilestone(milestoneId, currentUser.getId());
        return ResponseEntity.ok(updatedMilestone);
    }
}

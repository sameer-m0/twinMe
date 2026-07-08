package com.twinme.backend.goal.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GoalMilestoneDto {
    private UUID id;
    private UUID goalId;
    private String title;
    private String description;
    private boolean isCompleted;
    private LocalDateTime completedAt;
    private LocalDateTime targetDate;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}

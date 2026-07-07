package com.twinme.backend.goal.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GoalDto {
    private UUID id;
    private String title;
    private String description;
    private LocalDateTime targetDate;
    private String status;
    private LocalDateTime predictionCompletionDate;
    private List<GoalMilestoneDto> milestones;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}

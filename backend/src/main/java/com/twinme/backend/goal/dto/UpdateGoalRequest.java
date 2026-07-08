package com.twinme.backend.goal.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateGoalRequest {

    @NotBlank(message = "Goal title is required")
    private String title;

    private String description;

    private LocalDateTime targetDate;

    @NotBlank(message = "Goal status is required")
    private String status;

    private List<CreateMilestoneRequest> milestones;
}

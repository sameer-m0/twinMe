package com.twinme.backend.task.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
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
public class CreateTaskRequest {

    @NotBlank(message = "Title is required")
    private String title;

    private String description;

    @NotNull(message = "Priority is required")
    private String priority; // Must map to TaskPriority enum

    private String category;

    private LocalDateTime deadline;

    @NotNull(message = "Status is required")
    private String status; // Must map to TaskStatus enum

    private UUID parentTaskId;

    private boolean isRecurring;

    private String recurrenceRule;
}

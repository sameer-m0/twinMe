package com.twinme.backend.task.dto;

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
public class TaskDto {
    private UUID id;
    private String title;
    private String description;
    private String priority;
    private String category;
    private LocalDateTime deadline;
    private String status;
    private UUID parentTaskId;
    private List<TaskDto> subtasks;
    private boolean isRecurring;
    private String recurrenceRule;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}

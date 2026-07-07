package com.twinme.backend.task.service;

import com.twinme.backend.auth.domain.User;
import com.twinme.backend.task.dto.CreateTaskRequest;
import com.twinme.backend.task.dto.TaskDto;
import com.twinme.backend.task.dto.UpdateTaskRequest;

import java.util.List;
import java.util.UUID;

public interface TaskService {
    List<TaskDto> getTasks(UUID userId, String status, String priority, String category);
    TaskDto getTaskById(UUID taskId, UUID userId);
    TaskDto createTask(CreateTaskRequest request, User user);
    TaskDto updateTask(UUID taskId, UpdateTaskRequest request, UUID userId);
    void deleteTask(UUID taskId, UUID userId);
}

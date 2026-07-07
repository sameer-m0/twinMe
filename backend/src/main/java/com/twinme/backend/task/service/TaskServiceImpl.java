package com.twinme.backend.task.service;

import com.twinme.backend.auth.domain.User;
import com.twinme.backend.common.exception.ApiException;
import com.twinme.backend.task.domain.Task;
import com.twinme.backend.task.domain.TaskPriority;
import com.twinme.backend.task.domain.TaskStatus;
import com.twinme.backend.task.dto.CreateTaskRequest;
import com.twinme.backend.task.dto.TaskDto;
import com.twinme.backend.task.dto.UpdateTaskRequest;
import com.twinme.backend.task.mapper.TaskMapper;
import com.twinme.backend.task.repository.TaskRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TaskServiceImpl implements TaskService {

    private final TaskRepository taskRepository;
    private final TaskMapper taskMapper;

    @Override
    @Transactional(readOnly = true)
    public List<TaskDto> getTasks(UUID userId, String status, String priority, String category) {
        TaskStatus statusEnum = null;
        if (status != null && !status.isEmpty()) {
            try {
                statusEnum = TaskStatus.valueOf(status.toUpperCase());
            } catch (IllegalArgumentException e) {
                throw new ApiException("Invalid status value: " + status, HttpStatus.BAD_REQUEST);
            }
        }

        TaskPriority priorityEnum = null;
        if (priority != null && !priority.isEmpty()) {
            try {
                priorityEnum = TaskPriority.valueOf(priority.toUpperCase());
            } catch (IllegalArgumentException e) {
                throw new ApiException("Invalid priority value: " + priority, HttpStatus.BAD_REQUEST);
            }
        }

        List<Task> tasks = taskRepository.findByUserId(userId);
        
        final TaskStatus finalStatus = statusEnum;
        final TaskPriority finalPriority = priorityEnum;
        
        // Return top-level tasks only by default, so subtasks are nested inside them.
        // If a filter is applied, we return all matching tasks to avoid hiding them.
        boolean isFiltered = statusEnum != null || priorityEnum != null || (category != null && !category.isEmpty());
        
        return tasks.stream()
                .filter(t -> finalStatus == null || t.getStatus() == finalStatus)
                .filter(t -> finalPriority == null || t.getPriority() == finalPriority)
                .filter(t -> category == null || category.isEmpty() || (t.getCategory() != null && t.getCategory().equalsIgnoreCase(category)))
                .filter(t -> isFiltered || t.getParentTask() == null)
                .map(taskMapper::taskToTaskDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public TaskDto getTaskById(UUID taskId, UUID userId) {
        Task task = getTaskEntity(taskId, userId);
        return taskMapper.taskToTaskDto(task);
    }

    @Override
    @Transactional
    public TaskDto createTask(CreateTaskRequest request, User user) {
        TaskPriority priority;
        try {
            priority = TaskPriority.valueOf(request.getPriority().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new ApiException("Invalid priority: " + request.getPriority(), HttpStatus.BAD_REQUEST);
        }

        TaskStatus status;
        try {
            status = TaskStatus.valueOf(request.getStatus().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new ApiException("Invalid status: " + request.getStatus(), HttpStatus.BAD_REQUEST);
        }

        Task parentTask = null;
        if (request.getParentTaskId() != null) {
            parentTask = getTaskEntity(request.getParentTaskId(), user.getId());
        }

        Task task = Task.builder()
                .user(user)
                .title(request.getTitle())
                .description(request.getDescription())
                .priority(priority)
                .category(request.getCategory())
                .deadline(request.getDeadline())
                .status(status)
                .parentTask(parentTask)
                .isRecurring(request.isRecurring())
                .recurrenceRule(request.getRecurrenceRule())
                .build();

        Task savedTask = taskRepository.save(task);
        return taskMapper.taskToTaskDto(savedTask);
    }

    @Override
    @Transactional
    public TaskDto updateTask(UUID taskId, UpdateTaskRequest request, UUID userId) {
        Task task = getTaskEntity(taskId, userId);

        TaskPriority priority;
        try {
            priority = TaskPriority.valueOf(request.getPriority().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new ApiException("Invalid priority: " + request.getPriority(), HttpStatus.BAD_REQUEST);
        }

        TaskStatus status;
        try {
            status = TaskStatus.valueOf(request.getStatus().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new ApiException("Invalid status: " + request.getStatus(), HttpStatus.BAD_REQUEST);
        }

        task.setTitle(request.getTitle());
        task.setDescription(request.getDescription());
        task.setPriority(priority);
        task.setCategory(request.getCategory());
        task.setDeadline(request.getDeadline());
        task.setStatus(status);
        task.setRecurring(request.isRecurring());
        task.setRecurrenceRule(request.getRecurrenceRule());

        if (request.getParentTaskId() != null) {
            if (request.getParentTaskId().equals(taskId)) {
                throw new ApiException("A task cannot be its own parent", HttpStatus.BAD_REQUEST);
            }
            Task parentTask = getTaskEntity(request.getParentTaskId(), userId);
            
            // Check for circular reference
            Task temp = parentTask;
            while (temp != null) {
                if (temp.getId().equals(taskId)) {
                    throw new ApiException("Circular reference detected in task hierarchy", HttpStatus.BAD_REQUEST);
                }
                temp = temp.getParentTask();
            }
            
            task.setParentTask(parentTask);
        } else {
            task.setParentTask(null);
        }

        Task savedTask = taskRepository.save(task);
        return taskMapper.taskToTaskDto(savedTask);
    }

    @Override
    @Transactional
    public void deleteTask(UUID taskId, UUID userId) {
        Task task = getTaskEntity(taskId, userId);
        taskRepository.delete(task);
    }

    private Task getTaskEntity(UUID taskId, UUID userId) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ApiException("Task not found with ID: " + taskId, HttpStatus.NOT_FOUND));
        if (!task.getUser().getId().equals(userId)) {
            throw new ApiException("Access denied to task with ID: " + taskId, HttpStatus.FORBIDDEN);
        }
        return task;
    }
}

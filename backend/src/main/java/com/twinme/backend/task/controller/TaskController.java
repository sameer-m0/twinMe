package com.twinme.backend.task.controller;

import com.twinme.backend.auth.domain.User;
import com.twinme.backend.task.dto.CreateTaskRequest;
import com.twinme.backend.task.dto.TaskDto;
import com.twinme.backend.task.dto.UpdateTaskRequest;
import com.twinme.backend.task.service.TaskService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/tasks")
@RequiredArgsConstructor
public class TaskController {

    private final TaskService taskService;

    @GetMapping
    public ResponseEntity<List<TaskDto>> getTasks(
            @AuthenticationPrincipal User currentUser,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String priority,
            @RequestParam(required = false) String category) {
        
        List<TaskDto> tasks = taskService.getTasks(currentUser.getId(), status, priority, category);
        return ResponseEntity.ok(tasks);
    }

    @GetMapping("/{id}")
    public ResponseEntity<TaskDto> getTaskById(
            @AuthenticationPrincipal User currentUser,
            @PathVariable UUID id) {
        
        TaskDto task = taskService.getTaskById(id, currentUser.getId());
        return ResponseEntity.ok(task);
    }

    @PostMapping
    public ResponseEntity<TaskDto> createTask(
            @AuthenticationPrincipal User currentUser,
            @Valid @RequestBody CreateTaskRequest request) {
        
        TaskDto createdTask = taskService.createTask(request, currentUser);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdTask);
    }

    @PutMapping("/{id}")
    public ResponseEntity<TaskDto> updateTask(
            @AuthenticationPrincipal User currentUser,
            @PathVariable UUID id,
            @Valid @RequestBody UpdateTaskRequest request) {
        
        TaskDto updatedTask = taskService.updateTask(id, request, currentUser.getId());
        return ResponseEntity.ok(updatedTask);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTask(
            @AuthenticationPrincipal User currentUser,
            @PathVariable UUID id) {
        
        taskService.deleteTask(id, currentUser.getId());
        return ResponseEntity.noContent().build();
    }
}

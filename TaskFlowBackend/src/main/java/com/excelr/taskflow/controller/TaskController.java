package com.excelr.taskflow.controller;

import com.excelr.taskflow.dto.TaskRequest;
import com.excelr.taskflow.dto.TaskResponse;
import com.excelr.taskflow.service.TaskService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/lists/{listId}/tasks")
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @PostMapping
    public ResponseEntity<TaskResponse> createTask(@PathVariable Long listId,
                                                     @Valid @RequestBody TaskRequest request,
                                                     Authentication authentication) {
        return ResponseEntity.ok(taskService.createTask(listId, request, authentication.getName()));
    }

    @PutMapping("/{taskId}")
    public ResponseEntity<TaskResponse> updateTask(@PathVariable Long listId,
                                                     @PathVariable Long taskId,
                                                     @Valid @RequestBody TaskRequest request,
                                                     Authentication authentication) {
        return ResponseEntity.ok(taskService.updateTask(listId, taskId, request, authentication.getName()));
    }

    @DeleteMapping("/{taskId}")
    public ResponseEntity<Void> deleteTask(@PathVariable Long listId,
                                             @PathVariable Long taskId,
                                             Authentication authentication) {
        taskService.deleteTask(taskId, authentication.getName());
        return ResponseEntity.noContent().build();
    }
}
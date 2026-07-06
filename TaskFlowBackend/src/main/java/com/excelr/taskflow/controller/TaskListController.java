package com.excelr.taskflow.controller;

import com.excelr.taskflow.dto.TaskListRequest;
import com.excelr.taskflow.dto.TaskListResponse;
import com.excelr.taskflow.service.TaskListService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/boards/{boardId}/lists")
public class TaskListController {

    private final TaskListService taskListService;

    public TaskListController(TaskListService taskListService) {
        this.taskListService = taskListService;
    }

    @PostMapping
    public ResponseEntity<TaskListResponse> createList(@PathVariable Long boardId,
                                                          @Valid @RequestBody TaskListRequest request,
                                                          Authentication authentication) {
        return ResponseEntity.ok(taskListService.createTaskList(boardId, request, authentication.getName()));
    }

    @GetMapping
    public ResponseEntity<List<TaskListResponse>> getLists(@PathVariable Long boardId,
                                                             Authentication authentication) {
        return ResponseEntity.ok(taskListService.getTaskListsForBoard(boardId, authentication.getName()));
    }

    @PutMapping("/{listId}")
    public ResponseEntity<TaskListResponse> updateList(@PathVariable Long boardId,
                                                          @PathVariable Long listId,
                                                          @Valid @RequestBody TaskListRequest request,
                                                          Authentication authentication) {
        return ResponseEntity.ok(taskListService.updateTaskList(listId, request, authentication.getName()));
    }

    @DeleteMapping("/{listId}")
    public ResponseEntity<Void> deleteList(@PathVariable Long boardId,
                                             @PathVariable Long listId,
                                             Authentication authentication) {
        taskListService.deleteTaskList(listId, authentication.getName());
        return ResponseEntity.noContent().build();
    }
}
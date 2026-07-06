package com.excelr.taskflow.service;

import com.excelr.taskflow.dto.TaskListRequest;
import com.excelr.taskflow.dto.TaskListResponse;
import com.excelr.taskflow.dto.TaskResponse;
import com.excelr.taskflow.entity.Board;
import com.excelr.taskflow.entity.Task;
import com.excelr.taskflow.entity.TaskList;
import com.excelr.taskflow.entity.User;
import com.excelr.taskflow.repo.BoardMemberRepo;
import com.excelr.taskflow.repo.BoardRepo;
import com.excelr.taskflow.repo.TaskListRepo;
import com.excelr.taskflow.repo.UserRepo;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class TaskListService {

    private final TaskListRepo taskListRepo;
    private final BoardRepo boardRepo;
    private final BoardMemberRepo boardMemberRepo;
    private final UserRepo userRepo;
    private final ActivityLogService activityLogService;

    public TaskListService(TaskListRepo taskListRepo, BoardRepo boardRepo,
                            BoardMemberRepo boardMemberRepo, UserRepo userRepo,
                            ActivityLogService activityLogService) {
        this.taskListRepo = taskListRepo;
        this.boardRepo = boardRepo;
        this.boardMemberRepo = boardMemberRepo;
        this.userRepo = userRepo;
        this.activityLogService = activityLogService;
    }

    public TaskListResponse createTaskList(Long boardId, TaskListRequest request, String username) {
        User user = getUser(username);
        checkAccess(boardId, user.getId());

        Board board = boardRepo.findById(boardId)
                .orElseThrow(() -> new IllegalArgumentException("Board not found"));

        TaskList taskList = new TaskList();
        taskList.setName(request.getName());
        taskList.setPosition(request.getPosition());
        taskList.setBoard(board);

        TaskList saved = taskListRepo.save(taskList);
        activityLogService.log(board, user, "added the list \"" + saved.getName() + "\"");
        return toResponse(saved);
    }

    public List<TaskListResponse> getTaskListsForBoard(Long boardId, String username) {
        User user = getUser(username);
        checkAccess(boardId, user.getId());

        List<TaskList> lists = taskListRepo.findByBoardIdOrderByPositionAsc(boardId);
        return lists.stream().map(this::toResponse).toList();
    }

    public TaskListResponse updateTaskList(Long taskListId, TaskListRequest request, String username) {
        User user = getUser(username);
        TaskList taskList = taskListRepo.findById(taskListId)
                .orElseThrow(() -> new IllegalArgumentException("List not found"));

        checkAccess(taskList.getBoard().getId(), user.getId());

        String oldName = taskList.getName();
        taskList.setName(request.getName());
        if (request.getPosition() != null) {
            taskList.setPosition(request.getPosition());
        }

        TaskList saved = taskListRepo.save(taskList);
        if (!oldName.equals(saved.getName())) {
            activityLogService.log(saved.getBoard(), user, "renamed the list \"" + oldName + "\" to \"" + saved.getName() + "\"");
        }
        return toResponse(saved);
    }

    public void deleteTaskList(Long taskListId, String username) {
        User user = getUser(username);
        TaskList taskList = taskListRepo.findById(taskListId)
                .orElseThrow(() -> new IllegalArgumentException("List not found"));

        checkAccess(taskList.getBoard().getId(), user.getId());
        activityLogService.log(taskList.getBoard(), user, "deleted the list \"" + taskList.getName() + "\"");
        taskListRepo.delete(taskList);
    }

    private User getUser(String username) {
        return userRepo.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
    }

    private void checkAccess(Long boardId, Long userId) {
        if (!boardMemberRepo.existsByBoardIdAndUserId(boardId, userId)) {
            throw new SecurityException("You do not have access to this board");
        }
    }

    private TaskListResponse toResponse(TaskList taskList) {
        List<TaskResponse> taskResponses = taskList.getTasks().stream()
                .map(this::toTaskResponse)
                .toList();

        return new TaskListResponse(
                taskList.getId(),
                taskList.getName(),
                taskList.getPosition(),
                taskResponses
        );
    }

    private TaskResponse toTaskResponse(Task task) {
        return new TaskResponse(
                task.getId(),
                task.getTitle(),
                task.getDescription(),
                task.getDueDate(),
                task.getPriority() != null ? task.getPriority().name() : null,
                task.getStatus() != null ? task.getStatus().name() : null,
                task.getLabel() != null ? task.getLabel().name() : null,
                task.getPosition(),
                task.getAssignedTo() != null ? task.getAssignedTo().getUsername() : null
        );
    }
}
package com.excelr.taskflow.service;

import com.excelr.taskflow.dto.TaskRequest;
import com.excelr.taskflow.dto.TaskResponse;
import com.excelr.taskflow.entity.Priority;
import com.excelr.taskflow.entity.Task;
import com.excelr.taskflow.entity.TaskLabel;
import com.excelr.taskflow.entity.TaskList;
import com.excelr.taskflow.entity.TaskStatus;
import com.excelr.taskflow.entity.User;
import com.excelr.taskflow.repo.BoardMemberRepo;
import com.excelr.taskflow.repo.TaskListRepo;
import com.excelr.taskflow.repo.TaskRepo;
import com.excelr.taskflow.repo.UserRepo;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class TaskService {

    private final TaskRepo taskRepo;
    private final TaskListRepo taskListRepo;
    private final BoardMemberRepo boardMemberRepo;
    private final UserRepo userRepo;
    private final ActivityLogService activityLogService;

    public TaskService(TaskRepo taskRepo, TaskListRepo taskListRepo,
                        BoardMemberRepo boardMemberRepo, UserRepo userRepo,
                        ActivityLogService activityLogService) {
        this.taskRepo = taskRepo;
        this.taskListRepo = taskListRepo;
        this.boardMemberRepo = boardMemberRepo;
        this.userRepo = userRepo;
        this.activityLogService = activityLogService;
    }

    public TaskResponse createTask(Long taskListId, TaskRequest request, String username) {
        User user = getUser(username);

        TaskList taskList = taskListRepo.findById(taskListId)
                .orElseThrow(() -> new IllegalArgumentException("Task list not found"));

        checkAccess(taskList.getBoard().getId(), user.getId());

        Task task = new Task();
        task.setTitle(request.getTitle());
        task.setDescription(request.getDescription());
        task.setDueDate(request.getDueDate());
        task.setPosition(request.getPosition());
        task.setTaskList(taskList);
        task.setCreatedBy(user);

        if (request.getPriority() != null) {
            task.setPriority(Priority.valueOf(request.getPriority().toUpperCase()));
        }

        if (request.getStatus() != null) {
            task.setStatus(TaskStatus.valueOf(request.getStatus().toUpperCase()));
        }

        if (request.getLabel() != null && !request.getLabel().isBlank()) {
            task.setLabel(TaskLabel.valueOf(request.getLabel().toUpperCase()));
        }

        if (request.getAssignedToUserId() != null) {
            User assignee = userRepo.findById(request.getAssignedToUserId())
                    .orElseThrow(() -> new IllegalArgumentException("Assigned user not found"));
            task.setAssignedTo(assignee);
        }

        Task saved = taskRepo.save(task);
        activityLogService.log(taskList.getBoard(), user, "created the task \"" + saved.getTitle() + "\" in \"" + taskList.getName() + "\"");
        return toResponse(saved);
    }

    public TaskResponse updateTask(Long listId, Long taskId, TaskRequest request, String username) {
        User user = getUser(username);

        Task task = taskRepo.findById(taskId)
                .orElseThrow(() -> new IllegalArgumentException("Task not found"));

        checkAccess(task.getTaskList().getBoard().getId(), user.getId());

        TaskList targetList = taskListRepo.findById(listId)
                .orElseThrow(() -> new IllegalArgumentException("Task list not found"));

        checkAccess(targetList.getBoard().getId(), user.getId());

        TaskList oldList = task.getTaskList();
        boolean movedList = !oldList.getId().equals(targetList.getId());

        TaskStatus oldStatus = task.getStatus();
        String oldTitle = task.getTitle();

        task.setTitle(request.getTitle());
        task.setDescription(request.getDescription());
        task.setDueDate(request.getDueDate());
        task.setPosition(request.getPosition());

        if (request.getPriority() != null) {
            task.setPriority(Priority.valueOf(request.getPriority().toUpperCase()));
        }

        if (request.getStatus() != null) {
            task.setStatus(TaskStatus.valueOf(request.getStatus().toUpperCase()));
        }

        if (request.getLabel() != null) {
            task.setLabel(request.getLabel().isBlank() ? null : TaskLabel.valueOf(request.getLabel().toUpperCase()));
        }

        // Move task to a different list (drag-and-drop support)
        if (movedList) {
            task.setTaskList(targetList);
        }

        // Re-sequence positions of the other tasks that shifted as a result of this move/reorder
        resequenceSiblings(oldList, movedList ? targetList : null, task, request.getPosition());

        Task saved = taskRepo.save(task);

        if (movedList) {
            activityLogService.log(saved.getTaskList().getBoard(), user,
                    "moved the task \"" + saved.getTitle() + "\" from \"" + oldList.getName() + "\" to \"" + targetList.getName() + "\"");
        } else if (oldStatus != saved.getStatus() && saved.getStatus() != null) {
            activityLogService.log(saved.getTaskList().getBoard(), user,
                    "moved the task \"" + saved.getTitle() + "\" to " + saved.getStatus().name());
        } else if (!oldTitle.equals(saved.getTitle())) {
            activityLogService.log(saved.getTaskList().getBoard(), user,
                    "renamed the task \"" + oldTitle + "\" to \"" + saved.getTitle() + "\"");
        } else {
            activityLogService.log(saved.getTaskList().getBoard(), user,
                    "updated the task \"" + saved.getTitle() + "\"");
        }

        return toResponse(saved);
    }

    /**
     * Keeps sibling task positions contiguous (1..n) after a task is moved within a list
     * or across lists, so dropping a task at any index sticks after a refresh.
     */
    private void resequenceSiblings(TaskList sourceList, TaskList destList, Task movedTask, Integer newPosition) {
        int targetPosition = newPosition != null ? newPosition : Integer.MAX_VALUE;

        if (destList == null) {
            // Reordering within the same list
            var siblings = taskRepo.findByTaskListIdOrderByPositionAsc(sourceList.getId()).stream()
                    .filter(t -> !t.getId().equals(movedTask.getId()))
                    .toList();
            int pos = 1;
            for (Task sibling : siblings) {
                if (pos == targetPosition) pos++;
                if (!sibling.getPosition().equals(pos)) {
                    sibling.setPosition(pos);
                    taskRepo.save(sibling);
                }
                pos++;
            }
        } else {
            // Moved to a different list: close the gap in the old list...
            var oldSiblings = taskRepo.findByTaskListIdOrderByPositionAsc(sourceList.getId()).stream()
                    .filter(t -> !t.getId().equals(movedTask.getId()))
                    .toList();
            int pos = 1;
            for (Task sibling : oldSiblings) {
                if (!sibling.getPosition().equals(pos)) {
                    sibling.setPosition(pos);
                    taskRepo.save(sibling);
                }
                pos++;
            }
            // ...and make room in the new list
            var newSiblings = taskRepo.findByTaskListIdOrderByPositionAsc(destList.getId()).stream()
                    .filter(t -> !t.getId().equals(movedTask.getId()))
                    .toList();
            pos = 1;
            for (Task sibling : newSiblings) {
                if (pos == targetPosition) pos++;
                if (!sibling.getPosition().equals(pos)) {
                    sibling.setPosition(pos);
                    taskRepo.save(sibling);
                }
                pos++;
            }
        }
    }

    public void deleteTask(Long taskId, String username) {
        User user = getUser(username);

        Task task = taskRepo.findById(taskId)
                .orElseThrow(() -> new IllegalArgumentException("Task not found"));

        checkAccess(task.getTaskList().getBoard().getId(), user.getId());
        activityLogService.log(task.getTaskList().getBoard(), user, "deleted the task \"" + task.getTitle() + "\"");
        taskRepo.delete(task);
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

    private TaskResponse toResponse(Task task) {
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
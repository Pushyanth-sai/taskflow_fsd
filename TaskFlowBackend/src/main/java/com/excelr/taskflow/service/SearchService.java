package com.excelr.taskflow.service;

import com.excelr.taskflow.dto.SearchResultResponse;
import com.excelr.taskflow.entity.BoardMember;
import com.excelr.taskflow.entity.Task;
import com.excelr.taskflow.entity.TaskList;
import com.excelr.taskflow.entity.User;
import com.excelr.taskflow.repo.BoardMemberRepo;
import com.excelr.taskflow.repo.TaskListRepo;
import com.excelr.taskflow.repo.TaskRepo;
import com.excelr.taskflow.repo.UserRepo;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class SearchService {

    private final BoardMemberRepo boardMemberRepo;
    private final TaskListRepo taskListRepo;
    private final TaskRepo taskRepo;
    private final UserRepo userRepo;

    public SearchService(BoardMemberRepo boardMemberRepo, TaskListRepo taskListRepo,
                          TaskRepo taskRepo, UserRepo userRepo) {
        this.boardMemberRepo = boardMemberRepo;
        this.taskListRepo = taskListRepo;
        this.taskRepo = taskRepo;
        this.userRepo = userRepo;
    }

    public List<SearchResultResponse> searchTasks(String username, String query) {
        User user = userRepo.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        List<SearchResultResponse> results = new ArrayList<>();
        if (query == null || query.isBlank()) {
            return results;
        }
        String needle = query.toLowerCase();

        List<BoardMember> memberships = boardMemberRepo.findByUserId(user.getId());

        for (BoardMember membership : memberships) {
            List<TaskList> lists = taskListRepo.findByBoardIdOrderByPositionAsc(membership.getBoard().getId());
            for (TaskList list : lists) {
                List<Task> tasks = taskRepo.findByTaskListIdOrderByPositionAsc(list.getId());
                for (Task task : tasks) {
                    if (task.getTitle() != null && task.getTitle().toLowerCase().contains(needle)) {
                        results.add(new SearchResultResponse(
                                task.getId(),
                                task.getTitle(),
                                task.getStatus() != null ? task.getStatus().name() : null,
                                task.getPriority() != null ? task.getPriority().name() : null,
                                membership.getBoard().getId(),
                                membership.getBoard().getName(),
                                list.getId(),
                                list.getName()
                        ));
                    }
                }
            }
        }

        return results;
    }
}
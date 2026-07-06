package com.excelr.taskflow.service;

import com.excelr.taskflow.dto.StatsResponse;
import com.excelr.taskflow.entity.BoardMember;
import com.excelr.taskflow.entity.Task;
import com.excelr.taskflow.entity.TaskList;
import com.excelr.taskflow.entity.TaskStatus;
import com.excelr.taskflow.entity.User;
import com.excelr.taskflow.repo.BoardMemberRepo;
import com.excelr.taskflow.repo.TaskListRepo;
import com.excelr.taskflow.repo.TaskRepo;
import com.excelr.taskflow.repo.UserRepo;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class StatsService {

    private final BoardMemberRepo boardMemberRepo;
    private final TaskListRepo taskListRepo;
    private final TaskRepo taskRepo;
    private final UserRepo userRepo;

    public StatsService(BoardMemberRepo boardMemberRepo, TaskListRepo taskListRepo,
                         TaskRepo taskRepo, UserRepo userRepo) {
        this.boardMemberRepo = boardMemberRepo;
        this.taskListRepo = taskListRepo;
        this.taskRepo = taskRepo;
        this.userRepo = userRepo;
    }

    public StatsResponse getStats(String username) {
        User user = userRepo.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        List<BoardMember> memberships = boardMemberRepo.findByUserId(user.getId());
        long boardCount = memberships.size();

        long listCount = 0;
        long taskCount = 0;
        long completedCount = 0;

        for (BoardMember membership : memberships) {
            List<TaskList> lists = taskListRepo.findByBoardIdOrderByPositionAsc(membership.getBoard().getId());
            listCount += lists.size();

            for (TaskList list : lists) {
                List<Task> tasks = taskRepo.findByTaskListIdOrderByPositionAsc(list.getId());
                taskCount += tasks.size();
                completedCount += tasks.stream()
                        .filter(t -> t.getStatus() == TaskStatus.DONE)
                        .count();
            }
        }

        long pendingCount = taskCount - completedCount;

        return new StatsResponse(boardCount, listCount, taskCount, completedCount, pendingCount);
    }
}
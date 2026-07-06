package com.excelr.taskflow.service;

import com.excelr.taskflow.dto.ActivityLogResponse;
import com.excelr.taskflow.entity.ActivityLog;
import com.excelr.taskflow.entity.Board;
import com.excelr.taskflow.entity.User;
import com.excelr.taskflow.repo.ActivityLogRepo;
import com.excelr.taskflow.repo.BoardMemberRepo;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class ActivityLogService {

    private final ActivityLogRepo activityLogRepo;
    private final BoardMemberRepo boardMemberRepo;

    public ActivityLogService(ActivityLogRepo activityLogRepo, BoardMemberRepo boardMemberRepo) {
        this.activityLogRepo = activityLogRepo;
        this.boardMemberRepo = boardMemberRepo;
    }

    public void log(Board board, User user, String action) {
        activityLogRepo.save(new ActivityLog(board, user, action));
    }

    public void deleteAllForBoard(Long boardId) {
        activityLogRepo.deleteByBoardId(boardId);
    }

    public List<ActivityLogResponse> getActivityForBoard(Long boardId, Long requestingUserId) {
        if (!boardMemberRepo.existsByBoardIdAndUserId(boardId, requestingUserId)) {
            throw new SecurityException("You do not have access to this board");
        }
        return activityLogRepo.findByBoardIdOrderByCreatedAtDesc(boardId).stream()
                .map(a -> new ActivityLogResponse(
                        a.getId(),
                        a.getUser().getUsername(),
                        a.getAction(),
                        a.getCreatedAt()
                ))
                .toList();
    }
}
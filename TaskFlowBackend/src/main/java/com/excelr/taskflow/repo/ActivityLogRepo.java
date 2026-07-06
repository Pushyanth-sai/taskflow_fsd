package com.excelr.taskflow.repo;

import com.excelr.taskflow.entity.ActivityLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ActivityLogRepo extends JpaRepository<ActivityLog, Long> {
    List<ActivityLog> findByBoardIdOrderByCreatedAtDesc(Long boardId);
    void deleteByBoardId(Long boardId);
}
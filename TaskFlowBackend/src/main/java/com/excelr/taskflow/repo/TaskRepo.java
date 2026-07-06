package com.excelr.taskflow.repo;

import com.excelr.taskflow.entity.Task;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TaskRepo extends JpaRepository<Task, Long> {
    List<Task> findByTaskListIdOrderByPositionAsc(Long taskListId);
    List<Task> findByAssignedToId(Long userId);
    long countByCreatedById(Long userId);
}
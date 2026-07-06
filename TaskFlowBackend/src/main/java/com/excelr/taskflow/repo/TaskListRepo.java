package com.excelr.taskflow.repo;

import com.excelr.taskflow.entity.TaskList;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TaskListRepo extends JpaRepository<TaskList, Long> {
    List<TaskList> findByBoardIdOrderByPositionAsc(Long boardId);
}
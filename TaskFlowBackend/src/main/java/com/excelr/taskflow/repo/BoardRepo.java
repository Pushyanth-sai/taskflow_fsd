package com.excelr.taskflow.repo;

import com.excelr.taskflow.entity.Board;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BoardRepo extends JpaRepository<Board, Long> {
    List<Board> findByOwnerId(Long ownerId);
}
package com.excelr.taskflow.repo;

import com.excelr.taskflow.entity.BoardMember;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BoardMemberRepo extends JpaRepository<BoardMember, Long> {
    List<BoardMember> findByBoardId(Long boardId);
    List<BoardMember> findByUserId(Long userId);
    Optional<BoardMember> findByBoardIdAndUserId(Long boardId, Long userId);
    boolean existsByBoardIdAndUserId(Long boardId, Long userId);
}
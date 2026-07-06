package com.excelr.taskflow.controller;

import com.excelr.taskflow.dto.ActivityLogResponse;
import com.excelr.taskflow.dto.BoardRequest;
import com.excelr.taskflow.dto.BoardResponse;
import com.excelr.taskflow.repo.UserRepo;
import com.excelr.taskflow.service.ActivityLogService;
import com.excelr.taskflow.service.BoardService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/boards")
public class BoardController {

    private final BoardService boardService;
    private final ActivityLogService activityLogService;
    private final UserRepo userRepo;

    public BoardController(BoardService boardService, ActivityLogService activityLogService, UserRepo userRepo) {
        this.boardService = boardService;
        this.activityLogService = activityLogService;
        this.userRepo = userRepo;
    }

    @PostMapping
    public ResponseEntity<BoardResponse> createBoard(@Valid @RequestBody BoardRequest request,
                                                       Authentication authentication) {
        String username = authentication.getName();
        return ResponseEntity.ok(boardService.createBoard(request, username));
    }

    @GetMapping
    public ResponseEntity<List<BoardResponse>> getMyBoards(Authentication authentication) {
        String username = authentication.getName();
        return ResponseEntity.ok(boardService.getMyBoards(username));
    }
    

    @GetMapping("/{id}")
    public ResponseEntity<BoardResponse> getBoard(@PathVariable Long id, Authentication authentication) {
        String username = authentication.getName();
        return ResponseEntity.ok(boardService.getBoardById(id, username));
    }

    @PutMapping("/{id}")
    public ResponseEntity<BoardResponse> updateBoard(@PathVariable Long id,
                                                        @Valid @RequestBody BoardRequest request,
                                                        Authentication authentication) {
        String username = authentication.getName();
        return ResponseEntity.ok(boardService.updateBoard(id, request, username));
    }

    @GetMapping("/{id}/activity")
    public ResponseEntity<List<ActivityLogResponse>> getActivity(@PathVariable Long id, Authentication authentication) {
        Long userId = userRepo.findByUsername(authentication.getName())
                .orElseThrow(() -> new IllegalArgumentException("User not found"))
                .getId();
        return ResponseEntity.ok(activityLogService.getActivityForBoard(id, userId));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBoard(@PathVariable Long id, Authentication authentication) {
        String username = authentication.getName();
        boardService.deleteBoard(id, username);
        return ResponseEntity.noContent().build();
    }
}
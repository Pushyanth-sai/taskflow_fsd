package com.excelr.taskflow.controller;

import com.excelr.taskflow.dto.UserProfileResponse;
import com.excelr.taskflow.entity.User;
import com.excelr.taskflow.repo.BoardMemberRepo;
import com.excelr.taskflow.repo.TaskRepo;
import com.excelr.taskflow.repo.UserRepo;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserRepo userRepo;
    private final BoardMemberRepo boardMemberRepo;
    private final TaskRepo taskRepo;

    public UserController(UserRepo userRepo, BoardMemberRepo boardMemberRepo, TaskRepo taskRepo) {
        this.userRepo = userRepo;
        this.boardMemberRepo = boardMemberRepo;
        this.taskRepo = taskRepo;
    }

    @GetMapping("/me")
    public ResponseEntity<UserProfileResponse> getMyProfile(Authentication authentication) {
        User user = userRepo.findByUsername(authentication.getName())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        long boardsCount = boardMemberRepo.findByUserId(user.getId()).size();
        long tasksCreatedCount = taskRepo.countByCreatedById(user.getId());

        return ResponseEntity.ok(new UserProfileResponse(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                boardsCount,
                tasksCreatedCount
        ));
    }
}
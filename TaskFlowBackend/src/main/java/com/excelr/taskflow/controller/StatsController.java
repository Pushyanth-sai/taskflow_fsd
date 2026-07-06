package com.excelr.taskflow.controller;

import com.excelr.taskflow.dto.StatsResponse;
import com.excelr.taskflow.service.StatsService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/stats")
public class StatsController {

    private final StatsService statsService;

    public StatsController(StatsService statsService) {
        this.statsService = statsService;
    }

    @GetMapping
    public ResponseEntity<StatsResponse> getStats(Authentication authentication) {
        return ResponseEntity.ok(statsService.getStats(authentication.getName()));
    }
}
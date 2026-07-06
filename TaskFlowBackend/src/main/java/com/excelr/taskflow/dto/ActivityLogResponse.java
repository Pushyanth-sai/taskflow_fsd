package com.excelr.taskflow.dto;

import java.time.LocalDateTime;

public class ActivityLogResponse {

    private Long id;
    private String username;
    private String action;
    private LocalDateTime createdAt;

    public ActivityLogResponse() {}

    public ActivityLogResponse(Long id, String username, String action, LocalDateTime createdAt) {
        this.id = id;
        this.username = username;
        this.action = action;
        this.createdAt = createdAt;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getAction() { return action; }
    public void setAction(String action) { this.action = action; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
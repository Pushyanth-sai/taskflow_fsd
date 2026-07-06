package com.excelr.taskflow.dto;

public class UserProfileResponse {

    private Long id;
    private String username;
    private String email;
    private long boardsCount;
    private long tasksCreatedCount;

    public UserProfileResponse() {}

    public UserProfileResponse(Long id, String username, String email, long boardsCount, long tasksCreatedCount) {
        this.id = id;
        this.username = username;
        this.email = email;
        this.boardsCount = boardsCount;
        this.tasksCreatedCount = tasksCreatedCount;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public long getBoardsCount() { return boardsCount; }
    public void setBoardsCount(long boardsCount) { this.boardsCount = boardsCount; }

    public long getTasksCreatedCount() { return tasksCreatedCount; }
    public void setTasksCreatedCount(long tasksCreatedCount) { this.tasksCreatedCount = tasksCreatedCount; }
}
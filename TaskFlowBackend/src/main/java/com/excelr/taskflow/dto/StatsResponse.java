package com.excelr.taskflow.dto;

public class StatsResponse {

    private long boards;
    private long lists;
    private long tasks;
    private long completed;
    private long pending;

    public StatsResponse() {}

    public StatsResponse(long boards, long lists, long tasks, long completed, long pending) {
        this.boards = boards;
        this.lists = lists;
        this.tasks = tasks;
        this.completed = completed;
        this.pending = pending;
    }

    public long getBoards() { return boards; }
    public void setBoards(long boards) { this.boards = boards; }

    public long getLists() { return lists; }
    public void setLists(long lists) { this.lists = lists; }

    public long getTasks() { return tasks; }
    public void setTasks(long tasks) { this.tasks = tasks; }

    public long getCompleted() { return completed; }
    public void setCompleted(long completed) { this.completed = completed; }

    public long getPending() { return pending; }
    public void setPending(long pending) { this.pending = pending; }
}
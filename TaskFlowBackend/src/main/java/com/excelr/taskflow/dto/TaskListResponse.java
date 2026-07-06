package com.excelr.taskflow.dto;

import java.util.List;

public class TaskListResponse {

    private Long id;
    private String name;
    private Integer position;
    private List<TaskResponse> tasks;

    public TaskListResponse() {}

    public TaskListResponse(Long id, String name, Integer position, List<TaskResponse> tasks) {
        this.id = id;
        this.name = name;
        this.position = position;
        this.tasks = tasks;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public Integer getPosition() { return position; }
    public void setPosition(Integer position) { this.position = position; }

    public List<TaskResponse> getTasks() { return tasks; }
    public void setTasks(List<TaskResponse> tasks) { this.tasks = tasks; }
}
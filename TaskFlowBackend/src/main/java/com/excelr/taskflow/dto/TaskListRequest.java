package com.excelr.taskflow.dto;

import jakarta.validation.constraints.NotBlank;

public class TaskListRequest {

    @NotBlank
    private String name;

    private Integer position;

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public Integer getPosition() { return position; }
    public void setPosition(Integer position) { this.position = position; }
}
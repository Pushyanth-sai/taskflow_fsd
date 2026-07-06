package com.excelr.taskflow.dto;

public class SearchResultResponse {

    private Long taskId;
    private String taskTitle;
    private String status;
    private String priority;
    private Long boardId;
    private String boardName;
    private Long listId;
    private String listName;

    public SearchResultResponse() {}

    public SearchResultResponse(Long taskId, String taskTitle, String status, String priority,
                                 Long boardId, String boardName, Long listId, String listName) {
        this.taskId = taskId;
        this.taskTitle = taskTitle;
        this.status = status;
        this.priority = priority;
        this.boardId = boardId;
        this.boardName = boardName;
        this.listId = listId;
        this.listName = listName;
    }

    public Long getTaskId() { return taskId; }
    public void setTaskId(Long taskId) { this.taskId = taskId; }

    public String getTaskTitle() { return taskTitle; }
    public void setTaskTitle(String taskTitle) { this.taskTitle = taskTitle; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }

    public Long getBoardId() { return boardId; }
    public void setBoardId(Long boardId) { this.boardId = boardId; }

    public String getBoardName() { return boardName; }
    public void setBoardName(String boardName) { this.boardName = boardName; }

    public Long getListId() { return listId; }
    public void setListId(Long listId) { this.listId = listId; }

    public String getListName() { return listName; }
    public void setListName(String listName) { this.listName = listName; }
}
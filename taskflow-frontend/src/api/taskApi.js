import axiosClient from './axiosClient';

export const createTask = (listId, data) => axiosClient.post(`/lists/${listId}/tasks`, data);
export const updateTask = (listId, taskId, data) => axiosClient.put(`/lists/${listId}/tasks/${taskId}`, data);
export const deleteTask = (listId, taskId) => axiosClient.delete(`/lists/${listId}/tasks/${taskId}`);
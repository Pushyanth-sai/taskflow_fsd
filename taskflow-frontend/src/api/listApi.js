import axiosClient from './axiosClient';

export const getLists = (boardId) => axiosClient.get(`/boards/${boardId}/lists`);
export const createList = (boardId, data) => axiosClient.post(`/boards/${boardId}/lists`, data);
export const updateList = (boardId, listId, data) => axiosClient.put(`/boards/${boardId}/lists/${listId}`, data);
export const deleteList = (boardId, listId) => axiosClient.delete(`/boards/${boardId}/lists/${listId}`);
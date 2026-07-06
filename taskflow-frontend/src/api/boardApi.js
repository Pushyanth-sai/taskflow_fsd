import axiosClient from './axiosClient';

export const getMyBoards = () => axiosClient.get('/boards');
export const createBoard = (data) => axiosClient.post('/boards', data);
export const getBoardById = (id) => axiosClient.get(`/boards/${id}`);
export const updateBoard = (id, data) => axiosClient.put(`/boards/${id}`, data);
export const deleteBoard = (id) => axiosClient.delete(`/boards/${id}`);
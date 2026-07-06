import axiosClient from './axiosClient';

export const getBoardActivity = (boardId) => axiosClient.get(`/boards/${boardId}/activity`);
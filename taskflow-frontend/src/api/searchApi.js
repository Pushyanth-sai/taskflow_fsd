import axiosClient from './axiosClient';

export const searchTasks = (query) => axiosClient.get(`/search?q=${encodeURIComponent(query)}`);
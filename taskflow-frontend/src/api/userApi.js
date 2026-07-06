import axiosClient from './axiosClient';

export const getMyProfile = () => axiosClient.get('/users/me');
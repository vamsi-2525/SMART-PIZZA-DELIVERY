import axiosInstance from './axiosInstance';

export const authApi = {
  login:   (data)  => axiosInstance.post('/auth/login', data),
  register:(data)  => axiosInstance.post('/auth/register', data),
  refresh: (token) => axiosInstance.post('/auth/refresh', { refreshToken: token }),
  logout:  ()      => axiosInstance.post('/auth/logout'),
  profile: ()      => axiosInstance.get('/auth/me'),
};

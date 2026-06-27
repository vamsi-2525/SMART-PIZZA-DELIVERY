import axiosInstance from './axiosInstance';

export const aiApi = {
  getRecommendations: ()      => axiosInstance.get('/ai/recommendations'),
  getCombos:          ()      => axiosInstance.get('/ai/combos'),
  chat:               (msg)   => axiosInstance.post('/ai/chat', { message: msg }),
  getETA:             (ordId) => axiosInstance.get(`/ai/eta/${ordId}`),
};

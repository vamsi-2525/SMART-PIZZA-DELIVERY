import axiosInstance from './axiosInstance';

export const deliveryApi = {
  getAssigned:     ()          => axiosInstance.get('/delivery/orders'),
  updateLocation:  (id, data)  => axiosInstance.put(`/delivery/${id}/location`, data),
  getTracking:     (id)        => axiosInstance.get(`/delivery/${id}/tracking`),
  getRoute:        (id)        => axiosInstance.get(`/delivery/${id}/route`),
};

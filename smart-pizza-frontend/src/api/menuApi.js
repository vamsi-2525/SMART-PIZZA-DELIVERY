import axiosInstance from './axiosInstance';

export const menuApi = {
  getItems:     (params) => axiosInstance.get('/menu/items', { params }),
  getItem:      (id)     => axiosInstance.get(`/menu/items/${id}`),
  getCategories:()       => axiosInstance.get('/menu/categories'),
  createItem:   (data)   => axiosInstance.post('/menu/items', data),
  updateItem:   (id, d)  => axiosInstance.put(`/menu/items/${id}`, d),
  deleteItem:   (id)     => axiosInstance.delete(`/menu/items/${id}`),
  toggleAvail:  (id)     => axiosInstance.patch(`/menu/items/${id}/toggle`),
};

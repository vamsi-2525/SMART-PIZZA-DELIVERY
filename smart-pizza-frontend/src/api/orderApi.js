import axiosInstance from './axiosInstance';

export const orderApi = {
  getCart:       ()       => axiosInstance.get('/cart'),
  clearCart:     ()       => axiosInstance.delete('/cart'),
  applyCoupon:   (code)   => axiosInstance.post('/coupons/validate', { code }),
  placeOrder:    (data)   => axiosInstance.post('/orders', data),
  getOrders:     (params) => axiosInstance.get('/orders', { params }),
  getOrder:      (id)     => axiosInstance.get(`/orders/${id}`),
  cancelOrder:   (id)     => axiosInstance.post(`/orders/${id}/cancel`),
  updateStatus:  (id, s)  => axiosInstance.put(`/orders/${id}/status`, { status: s }),
};

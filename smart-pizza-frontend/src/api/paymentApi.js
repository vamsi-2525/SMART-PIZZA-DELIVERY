import axiosInstance from './axiosInstance';

export const paymentApi = {
  createOrder: (data)   => axiosInstance.post('/payments/create-order', data),
  verify:      (data)   => axiosInstance.post('/payments/verify', data),
  getInvoice:  (ordId)  => axiosInstance.get(`/payments/${ordId}/invoice`, { responseType: 'blob' }),
};

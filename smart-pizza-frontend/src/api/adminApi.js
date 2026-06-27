import axiosInstance from './axiosInstance';

export const adminApi = {
  getRevenue:         (p) => axiosInstance.get('/admin/analytics/revenue', { params: p }),
  getOrderStats:      (p) => axiosInstance.get('/admin/analytics/orders', { params: p }),
  getDeliveryStats:   ()  => axiosInstance.get('/admin/analytics/delivery'),
  getCustomerTrends:  ()  => axiosInstance.get('/admin/analytics/customers'),
  getAllUsers:         (p) => axiosInstance.get('/admin/users', { params: p }),
  getDeliveryAgents:  ()  => axiosInstance.get('/admin/delivery-agents'),
  createCoupon:       (d) => axiosInstance.post('/admin/coupons', d),
  getCoupons:         ()  => axiosInstance.get('/admin/coupons'),
  deleteCoupon:       (id)=> axiosInstance.delete(`/admin/coupons/${id}`),
  toggleCoupon:       (id)=> axiosInstance.patch(`/admin/coupons/${id}/toggle`),
  getAllOrders:        (p) => axiosInstance.get('/admin/orders', { params: p }),
  assignDelivery:     (orderId, agentId) => axiosInstance.post(`/delivery/${orderId}/assign/${agentId}`),
};

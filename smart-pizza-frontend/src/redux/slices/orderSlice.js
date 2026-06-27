import { createSlice } from '@reduxjs/toolkit';

const orderSlice = createSlice({
  name: 'order',
  initialState: {
    orders:         [],
    currentOrder:   null,
    trackingData:   null,
    loading:        false,
    error:          null,
    pagination:     { page: 0, size: 10, total: 0 },
  },
  reducers: {
    setOrders(state, { payload }) {
      state.orders     = payload.content ?? payload;
      state.pagination = {
        page:  payload.number      ?? 0,
        size:  payload.size        ?? 10,
        total: payload.totalElements ?? payload.length ?? 0,
      };
    },
    setCurrentOrder(state, { payload }) { state.currentOrder = payload; },
    setTrackingData(state, { payload }) { state.trackingData = payload; },
    updateOrderStatus(state, { payload }) {
      const o = state.orders.find(o => o.id === payload.id);
      if (o) o.status = payload.status;
      if (state.currentOrder?.id === payload.id)
        state.currentOrder.status = payload.status;
    },
    setLoading(state, { payload }) { state.loading = payload; },
    setError(state, { payload })   { state.error   = payload; },
  },
});

export const {
  setOrders, setCurrentOrder, setTrackingData,
  updateOrderStatus, setLoading, setError,
} = orderSlice.actions;
export default orderSlice.reducer;

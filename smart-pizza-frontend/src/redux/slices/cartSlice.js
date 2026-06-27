import { createSlice } from '@reduxjs/toolkit';

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items:    [],
    coupon:   null,
    subtotal: 0,
    discount: 0,
    tax:      0,
    total:    0,
    loading:  false,
  },
  reducers: {
    setCart(state, { payload }) {
      state.items    = payload.items    ?? [];
      state.coupon   = payload.coupon   ?? null;
      state.subtotal = payload.subtotal ?? 0;
      state.discount = payload.discount ?? 0;
      state.tax      = payload.tax      ?? 0;
      state.total    = payload.total    ?? 0;
    },
    addItemLocal(state, { payload }) {
      const existing = state.items.find(i => i.menuItemId === payload.menuItemId);
      if (existing) {
        existing.quantity += payload.quantity ?? 1;
      } else {
        state.items.push({ ...payload, quantity: payload.quantity ?? 1 });
      }
      cartSlice.caseReducers.recalculate(state);
    },
    removeItemLocal(state, { payload }) {
      state.items = state.items.filter(i => i.menuItemId !== payload);
      cartSlice.caseReducers.recalculate(state);
    },
    updateQtyLocal(state, { payload }) {
      const item = state.items.find(i => i.menuItemId === payload.menuItemId);
      if (item) item.quantity = payload.quantity;
      cartSlice.caseReducers.recalculate(state);
    },
    applyCouponLocal(state, { payload }) {
      state.coupon   = payload;
      state.discount = payload.discountType === 'PERCENT'
        ? state.subtotal * (payload.discountValue / 100)
        : payload.discountValue;
      cartSlice.caseReducers.recalculate(state);
    },
    removeCouponLocal(state) {
      state.coupon   = null;
      state.discount = 0;
      cartSlice.caseReducers.recalculate(state);
    },
    clearCart(state) {
      state.items    = [];
      state.coupon   = null;
      state.subtotal = 0;
      state.discount = 0;
      state.tax      = 0;
      state.total    = 0;
    },
    recalculate(state) {
      state.subtotal = state.items.reduce(
        (sum, i) => sum + i.price * i.quantity, 0
      );
      const taxable  = state.subtotal - state.discount;
      state.tax      = taxable * 0.18;
      state.total    = taxable + state.tax;
    },
    setLoading(state, { payload }) { state.loading = payload; },
  },
});

export const {
  setCart, addItemLocal, removeItemLocal, updateQtyLocal,
  applyCouponLocal, removeCouponLocal, clearCart, setLoading,
} = cartSlice.actions;
export default cartSlice.reducer;

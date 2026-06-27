import { createSlice } from '@reduxjs/toolkit';

const notificationSlice = createSlice({
  name: 'notification',
  initialState: { items: [], unreadCount: 0 },
  reducers: {
    addNotification(state, { payload }) {
      state.items.unshift({ ...payload, read: false, id: Date.now() });
      state.unreadCount += 1;
    },
    markAllRead(state) {
      state.items.forEach(n => (n.read = true));
      state.unreadCount = 0;
    },
    clearNotifications(state) {
      state.items = [];
      state.unreadCount = 0;
    },
  },
});

export const { addNotification, markAllRead, clearNotifications } = notificationSlice.actions;
export default notificationSlice.reducer;

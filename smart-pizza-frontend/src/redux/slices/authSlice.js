import { createSlice } from '@reduxjs/toolkit';

const stored = JSON.parse(localStorage.getItem('auth') || 'null');

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user:        stored?.user        || null,
    accessToken: stored?.accessToken || null,
    role:        stored?.role        || null,
    isAuthenticated: !!stored?.accessToken,
  },
  reducers: {
    setCredentials(state, { payload }) {
      state.user            = payload.user;
      state.accessToken     = payload.accessToken;
      state.role            = payload.role;
      state.isAuthenticated = true;
      localStorage.setItem('auth', JSON.stringify(payload));
      if (payload.refreshToken)
        localStorage.setItem('refreshToken', payload.refreshToken);
    },
    setAccessToken(state, { payload }) {
      state.accessToken = payload;
      const auth = JSON.parse(localStorage.getItem('auth') || '{}');
      auth.accessToken = payload;
      localStorage.setItem('auth', JSON.stringify(auth));
    },
    logout(state) {
      state.user = null; state.accessToken = null;
      state.role = null; state.isAuthenticated = false;
      localStorage.removeItem('auth');
      localStorage.removeItem('refreshToken');
    },
    updateProfile(state, { payload }) {
      state.user = { ...state.user, ...payload };
      const auth = JSON.parse(localStorage.getItem('auth') || '{}');
      auth.user  = state.user;
      localStorage.setItem('auth', JSON.stringify(auth));
    },
  },
});

export const { setCredentials, setAccessToken, logout, updateProfile } = authSlice.actions;
export default authSlice.reducer;

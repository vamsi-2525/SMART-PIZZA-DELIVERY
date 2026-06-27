import React, { createContext, useContext, useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setCredentials, logout } from '../redux/slices/authSlice';
import { authApi } from '../api/authApi';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const dispatch = useDispatch();
  const { user, token } = useSelector(state => state.auth);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if token exists in localStorage on mount and validate it
    const initAuth = async () => {
      try {
        if (token) {
           // Optionally, hit a /me endpoint if available
        }
      } catch (err) {
        dispatch(logout());
      } finally {
        setLoading(false);
      }
    };
    initAuth();
  }, [token, dispatch]);

  const login = async (credentials) => {
    const { data } = await authApi.login(credentials);
    dispatch(setCredentials({ user: data.user, accessToken: data.accessToken, role: data.role }));
    return data;
  };

  const register = async (credentials) => {
    const { data } = await authApi.register(credentials);
    dispatch(setCredentials({ user: data.user, accessToken: data.accessToken, role: data.role }));
    return data;
  };

  const logoutAction = () => {
    dispatch(logout());
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout: logoutAction, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

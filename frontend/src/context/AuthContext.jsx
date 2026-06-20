import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/authService.js';
import { setAuthToken } from '../services/api.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('chat_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const boot = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        setAuthToken(token);
        const data = await authService.me();
        setUser(data.user);
      } catch {
        localStorage.removeItem('chat_token');
        setAuthToken(null);
        setToken(null);
      } finally {
        setLoading(false);
      }
    };

    boot();
  }, [token]);

  const saveSession = (data) => {
    localStorage.setItem('chat_token', data.token);
    setAuthToken(data.token);
    setToken(data.token);
    setUser(data.user);
  };

  const login = async (credentials) => {
    const data = await authService.login(credentials);
    saveSession(data);
  };

  const register = async (payload) => {
    const data = await authService.register(payload);
    saveSession(data);
  };

  const logout = () => {
    localStorage.removeItem('chat_token');
    setAuthToken(null);
    setToken(null);
    setUser(null);
  };

  const value = useMemo(
    () => ({ user, token, loading, login, register, logout }),
    [user, token, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);

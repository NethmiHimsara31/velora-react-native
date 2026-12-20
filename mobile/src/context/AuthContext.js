import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../api/client';
import { KEYS } from '../utils/storage';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true);

  // Restore the saved session when the app opens
  useEffect(() => {
    (async () => {
      try {
        const [token, saved] = await Promise.all([
          AsyncStorage.getItem(KEYS.TOKEN),
          AsyncStorage.getItem(KEYS.USER),
        ]);
        if (token && saved) {
          setUser(JSON.parse(saved));
          // refresh from server; if the token expired, log out
          try {
            const { data } = await api.get('/auth/me');
            setUser(data);
            await AsyncStorage.setItem(KEYS.USER, JSON.stringify(data));
          } catch (e) {
            if (e?.response?.status === 401) await logout();
          }
        }
      } finally {
        setBooting(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const saveSession = async ({ token, user: u }) => {
    await AsyncStorage.multiSet([[KEYS.TOKEN, token], [KEYS.USER, JSON.stringify(u)]]);
    setUser(u);
  };

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    await saveSession(data);
  };

  const register = async (name, email, password) => {
    const { data } = await api.post('/auth/register', { name, email, password });
    await saveSession(data);
  };

  const logout = async () => {
    await AsyncStorage.multiRemove([KEYS.TOKEN, KEYS.USER]);
    setUser(null);
  };

  const updateProfile = async (payload) => {
    const { data } = await api.put('/auth/me', payload);
    setUser(data);
    await AsyncStorage.setItem(KEYS.USER, JSON.stringify(data));
  };

  return (
    <AuthContext.Provider value={{ user, booting, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

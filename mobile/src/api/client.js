// Axios instance - attaches the JWT saved in AsyncStorage to every request
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../config';
import { KEYS } from '../utils/storage';

const api = axios.create({ baseURL: `${API_URL}/api`, timeout: 15000 });

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem(KEYS.TOKEN);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Turns any axios error into a friendly message
export const errMsg = (e) => {
  if (e?.response?.data?.message) return e.response.data.message;
  if (e?.message === 'Network Error' || e?.code === 'ECONNABORTED') {
    return 'Cannot reach the server. Check API_URL in src/config.js and that the backend is running.';
  }
  return e?.message || 'Something went wrong';
};

export default api;

import axios from 'axios';
import { Platform } from 'react-native';

// Note for production: Replace this with your actual hosted domain (e.g. https://api.vitaflux.com)
const getBaseUrl = () => {
  if (process.env.EXPO_PUBLIC_API_URL) return process.env.EXPO_PUBLIC_API_URL;
  // 10.0.2.2 is the special IP for Android Emulator to access localhost
  if (Platform.OS === 'android') return 'http://10.0.2.2:5000';
  return 'http://127.0.0.1:5000';
};

const api = axios.create({
  baseURL: getBaseUrl(),
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;

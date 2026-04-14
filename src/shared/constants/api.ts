import { Platform } from 'react-native';

const getBaseUrl = () => {
  if (Platform.OS === 'android') return 'http://10.0.2.2:8080';
  return 'http://localhost:8080'; // iOS simulator and web
};

export const API_BASE_URL = getBaseUrl();

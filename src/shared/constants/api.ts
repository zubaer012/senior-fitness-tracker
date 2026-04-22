import { Platform } from 'react-native';

// Set this to your Mac's local network IP when running on a physical device.
// Find it with: ipconfig getifaddr en0
const MAC_LOCAL_IP = 'YOUR_MAC_IP_HERE';

const getBaseUrl = () => {
  if (Platform.OS === 'android') return 'http://10.0.2.2:8080';
  return `http://${MAC_LOCAL_IP}:8080`;
};

export const API_BASE_URL = getBaseUrl();

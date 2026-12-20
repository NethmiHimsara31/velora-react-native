// ============================================================
// API_URL is detected AUTOMATICALLY - you do not need to change anything.
//   Web browser  -> http://<same host as the page>:4000   (localhost)
//   Phone (Expo Go) / emulator -> http://<your PC's IP that Expo is using>:4000
// Only if auto-detect fails, create a file named .env in the mobile folder with:
//   EXPO_PUBLIC_API_URL=http://192.168.1.10:4000
// ============================================================
import { Platform } from 'react-native';
import Constants from 'expo-constants';

const PORT = 4000;

const detectHost = () => {
  if (Platform.OS === 'web') {
    return typeof window !== 'undefined' && window.location.hostname ? window.location.hostname : 'localhost';
  }
  const hostUri =
    (Constants.expoConfig && Constants.expoConfig.hostUri) ||
    (Constants.expoGoConfig && Constants.expoGoConfig.debuggerHost) ||
    '';
  return hostUri ? hostUri.split(':')[0] : 'localhost';
};

export const API_URL = process.env.EXPO_PUBLIC_API_URL || `http://${detectHost()}:${PORT}`;
export const APP_NAME = 'Velora';

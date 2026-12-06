import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const KEY = 'darija-settings';

// The Android emulator reaches the PC at 10.0.2.2. A real phone needs the PC's Wi-Fi IP (set it in Settings).
export const DEFAULT_SETTINGS = {
  url: Platform.OS === 'android'
    ? 'http://10.0.2.2:8080/api/translate'
    : 'http://localhost:8080/api/translate',
  user: 'admin',
  pass: 'admin',
};

export async function loadSettings() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings) {
  await AsyncStorage.setItem(KEY, JSON.stringify(settings));
}
import AsyncStorage from '@react-native-async-storage/async-storage';

import { defaultSettings, sampleBookings } from '@/data/sample-data';
import { Booking, Settings } from '@/types/booking';

const BOOKINGS_KEY = 'horse-booking-manager:bookings:v1';
const SETTINGS_KEY = 'horse-booking-manager:settings:v1';
const SEEDED_KEY = 'horse-booking-manager:seeded:v1';

async function readJson<T>(key: string, fallback: T): Promise<T> {
  const value = await AsyncStorage.getItem(key);
  if (!value) {
    return fallback;
  }
  return JSON.parse(value) as T;
}

export async function loadBookings() {
  const seeded = await AsyncStorage.getItem(SEEDED_KEY);
  if (!seeded) {
    await AsyncStorage.setItem(BOOKINGS_KEY, JSON.stringify(sampleBookings));
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(defaultSettings));
    await AsyncStorage.setItem(SEEDED_KEY, 'true');
    return sampleBookings;
  }
  return readJson<Booking[]>(BOOKINGS_KEY, []);
}

export async function saveBookings(bookings: Booking[]) {
  await AsyncStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
}

export async function loadSettings() {
  return readJson<Settings>(SETTINGS_KEY, defaultSettings);
}

export async function saveSettings(settings: Settings) {
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

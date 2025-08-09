import { initializeApp, getApps } from 'firebase/app';
import Constants from 'expo-constants';

export function initializeFirebase() {
  if (getApps().length > 0) return;
  const firebaseConfig = (Constants.expoConfig?.extra as any)?.firebase;
  if (!firebaseConfig || !firebaseConfig.apiKey) {
    console.warn('Firebase config missing. Please set extra.firebase in app.json.');
    return;
  }
  initializeApp(firebaseConfig);
}
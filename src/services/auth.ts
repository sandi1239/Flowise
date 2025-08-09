import { useEffect, useState } from 'react';
import { getAuth, onAuthStateChanged, signInAnonymously } from 'firebase/auth';
import { getApps } from 'firebase/app';
import { initializeFirebase } from './firebase';

export function useAuthReady(): boolean {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (getApps().length === 0) {
      initializeFirebase();
    }
    const auth = getAuth();
    const unsub = onAuthStateChanged(auth, () => {
      setReady(true);
    });
    signInAnonymously(auth).catch(() => setReady(true));
    return () => unsub();
  }, []);

  return ready;
}

export function getCurrentUserId(): string | null {
  try {
    if (getApps().length === 0) {
      initializeFirebase();
    }
    const auth = getAuth();
    return auth.currentUser?.uid ?? null;
  } catch {
    return null;
  }
}
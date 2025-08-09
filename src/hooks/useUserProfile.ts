import { useEffect, useState } from 'react';
import { getFirestore, doc, onSnapshot } from 'firebase/firestore';
import { getCurrentUserId } from '@/services/auth';
import type { UserProfile } from '@/services/data';

export function useUserProfile() {
  const [isLoading, setIsLoading] = useState(true);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    const uid = getCurrentUserId();
    if (!uid) {
      setIsLoading(false);
      return;
    }
    const db = getFirestore();
    const ref = doc(db, 'users', uid);
    const unsub = onSnapshot(ref, (snap) => {
      setProfile(snap.exists() ? (snap.data() as UserProfile) : null);
      setIsLoading(false);
    });
    return () => unsub();
  }, []);

  return { isLoading, profile };
}
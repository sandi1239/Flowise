import { useEffect, useState } from 'react';
import { getFirestore, collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { getCurrentUserId } from '@/services/auth';

export type DoseLog = {
  timestamp: any;
  status: 'taken' | 'missed';
};

export function useDoseLogs() {
  const [logs, setLogs] = useState<DoseLog[]>([]);

  useEffect(() => {
    const uid = getCurrentUserId();
    if (!uid) return;
    const db = getFirestore();
    const q = query(collection(db, 'users', uid, 'logs'), orderBy('timestamp', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      setLogs(snap.docs.map((d) => d.data() as DoseLog));
    });
    return () => unsub();
  }, []);

  return { logs };
}
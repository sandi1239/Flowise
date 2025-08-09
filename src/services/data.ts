import { getFirestore, doc, setDoc, getDoc, collection, addDoc, Timestamp } from 'firebase/firestore';
import { getCurrentUserId } from './auth';
import { scheduleDailyNotification, scheduleOneOffInMinutes } from './notifications';

export type UserProfile = {
  name: string;
  medName: string;
  medType: 'pill' | 'drops';
  dosesPerReminder: number;
  times: string[]; // HH:mm
  photoUrl?: string;
};

export async function saveUserProfile(profile: UserProfile) {
  const uid = getCurrentUserId();
  if (!uid) throw new Error('No user id');
  const db = getFirestore();
  await setDoc(doc(db, 'users', uid), profile, { merge: true });
}

export async function fetchUserProfile(): Promise<UserProfile | null> {
  const uid = getCurrentUserId();
  if (!uid) return null;
  const db = getFirestore();
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? (snap.data() as UserProfile) : null;
}

export async function logDoseTaken(status: 'taken' | 'missed') {
  const uid = getCurrentUserId();
  if (!uid) return;
  const db = getFirestore();
  await addDoc(collection(db, 'users', uid, 'logs'), {
    timestamp: Timestamp.now(),
    status,
  });
}

export async function scheduleDailyReminders(profile: UserProfile) {
  for (const t of profile.times) {
    const [hh, mm] = t.split(':').map((n) => parseInt(n, 10));
    await scheduleDailyNotification(
      hh,
      mm,
      'Medication Reminder',
      `Time to take ${profile.dosesPerReminder} ${profile.medType}.`
    );
  }
}

export async function scheduleSnoozeInMinutes(minutes: number) {
  await scheduleOneOffInMinutes(minutes, 'Snoozed Reminder', 'Time to take your medication.');
}
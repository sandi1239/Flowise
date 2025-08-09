import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { getCurrentUserId } from './auth';

export async function uploadImageAsync(uri: string): Promise<string> {
  const userId = getCurrentUserId() || 'anonymous';
  const response = await fetch(uri);
  const blob = await response.blob();
  const storage = getStorage();
  const objectRef = ref(storage, `users/${userId}/medication.jpg`);
  await uploadBytes(objectRef, blob, { contentType: blob.type || 'image/jpeg' });
  return getDownloadURL(objectRef);
}
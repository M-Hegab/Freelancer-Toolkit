import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/config.js';

export async function updateProfile(uid, patch) {
  const ref = doc(db, 'users', uid);
  await setDoc(ref, { ...patch, updatedAt: serverTimestamp() }, { merge: true });
}

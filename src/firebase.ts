import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  projectId: 'daily-studio-music-dq',
  appId: '1:360606163875:web:3f3c25d1eedb2600603016',
  storageBucket: 'daily-studio-music-dq.firebasestorage.app',
  apiKey: 'AIzaSyCWaPqxomjmZU66YhXyIH7LUWZV6ioXMpM',
  authDomain: 'daily-studio-music-dq.firebaseapp.com',
  messagingSenderId: '360606163875',
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

// Firestore rejects explicit `undefined` property values. Strip them recursively before writing.
export function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((v) => stripUndefined(v)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefined(v);
      }
    }
    return out as T;
  }
  return value;
}

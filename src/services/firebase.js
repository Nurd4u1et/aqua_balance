import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from 'firebase/firestore';
import config, { isFirebaseConfigured } from './firebaseConfig.js';

let auth = null;
let db = null;

if (isFirebaseConfigured) {
  const app = initializeApp(config);
  auth = getAuth(app);
  try {
    db = initializeFirestore(app, {
      localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
    });
  } catch {
    db = getFirestore(app);
  }
}

export { auth, db, isFirebaseConfigured };

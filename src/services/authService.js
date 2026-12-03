import {
  browserLocalPersistence,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from './firebase.js';

function requireAuth() {
  if (!isFirebaseConfigured || !auth) {
    throw new Error('Firebase is not configured. Add the Firebase values to .env.local, then restart the app.');
  }
  return auth;
}

export function authMessage(error) {
  const messages = {
    'auth/email-already-in-use': 'An account with this email already exists.',
    'auth/invalid-email': 'Enter a valid email address.',
    'auth/invalid-credential': 'Email or password is incorrect.',
    'auth/weak-password': 'Choose a stronger password.',
    'auth/network-request-failed': 'Check your internet connection and try again.',
    'auth/too-many-requests': 'Too many attempts. Wait a moment and try again.',
    'auth/account-exists-with-different-credential': 'An account with this email already uses a different sign-in method.',
    'auth/cancelled-popup-request': 'Another sign-in window is already open.',
    'auth/operation-not-allowed': 'Google sign-in is not enabled in Firebase Authentication.',
    'auth/popup-blocked': 'Allow pop-ups for this site and try again.',
    'auth/popup-closed-by-user': 'Google sign-in was cancelled.',
    'auth/unauthorized-domain': 'Add this website domain to Firebase Authentication’s authorized domains.',
  };
  return messages[error.code] || error.message || 'Authentication failed. Please try again.';
}

export async function createAccount(name, email, password) {
  const client = requireAuth();
  await setPersistence(client, browserLocalPersistence);
  const credential = await createUserWithEmailAndPassword(client, email.trim(), password);
  await updateProfile(credential.user, { displayName: name.trim() });
  return credential.user;
}

export async function login(email, password) {
  const client = requireAuth();
  await setPersistence(client, browserLocalPersistence);
  const credential = await signInWithEmailAndPassword(client, email.trim(), password);
  return credential.user;
}

export async function loginWithGoogle() {
  const client = requireAuth();
  await setPersistence(client, browserLocalPersistence);
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const credential = await signInWithPopup(client, provider);
  return credential.user;
}

export async function logout() {
  const client = requireAuth();
  await signOut(client);
}

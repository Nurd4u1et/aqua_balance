import { collection, deleteDoc, doc, getDocs, setDoc } from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase.js';

function favoritesCollection(uid) {
  if (!db || !isFirebaseConfigured) throw new Error('Firebase is not configured.');
  return collection(db, 'users', uid, 'favorites');
}

export async function getUserFavorites(uid) {
  const snapshot = await getDocs(favoritesCollection(uid));
  return snapshot.docs.map((favorite) => favorite.id);
}

export async function saveUserFavorite(uid, speciesId) {
  await setDoc(doc(favoritesCollection(uid), String(speciesId)), {
    speciesId: String(speciesId),
    createdAt: new Date().toISOString(),
  });
}

export async function removeUserFavorite(uid, speciesId) {
  await deleteDoc(doc(favoritesCollection(uid), String(speciesId)));
}

export async function mergeGuestFavorites(uid, guestIds) {
  await Promise.all(guestIds.map((speciesId) => saveUserFavorite(uid, speciesId)));
}

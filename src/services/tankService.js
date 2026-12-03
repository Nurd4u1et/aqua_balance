import {
  collection, deleteDoc, doc, getDoc, getDocs, increment, serverTimestamp, setDoc, updateDoc,
} from 'firebase/firestore';
import { clearCache, getCache, setCache } from './cache.js';
import { db, isFirebaseConfigured } from './firebase.js';

function userTanks(uid) {
  if (!db || !isFirebaseConfigured) throw new Error('Firebase is not configured.');
  return collection(db, 'users', uid, 'tanks');
}

function tankRef(uid, tankId) {
  return doc(userTanks(uid), tankId);
}

function fromSnapshot(snapshot) {
  return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null;
}

export async function getTanks(uid, { force = false } = {}) {
  const key = `tanks:${uid}`;
  if (!force) {
    const cached = getCache(key);
    if (cached) return cached;
  }
  const snapshot = await getDocs(userTanks(uid));
  const tanks = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
  return setCache(key, tanks, 30_000);
}

export async function getTank(uid, tankId, { force = false } = {}) {
  const key = `tank:${uid}:${tankId}`;
  if (!force) {
    const cached = getCache(key);
    if (cached) return cached;
  }
  const tank = fromSnapshot(await getDoc(tankRef(uid, tankId)));
  if (!tank) return null;
  return setCache(key, tank, 30_000);
}

export async function createTank(uid, values) {
  const ref = doc(userTanks(uid));
  const now = serverTimestamp();
  await setDoc(ref, {
    ...values,
    tankRevision: 0,
    lastSimulation: null,
    createdAt: now,
    updatedAt: now,
  });
  clearCache(`tanks:${uid}`);
  return ref.id;
}

const simulationFields = ['waterType', 'volumeLiters', 'temperature', 'ph', 'filterLevel', 'stock'];

export async function updateTank(uid, tankId, values) {
  const revisionChange = simulationFields.some((field) => field in values);
  await updateDoc(tankRef(uid, tankId), {
    ...values,
    updatedAt: serverTimestamp(),
    ...(revisionChange ? { tankRevision: increment(1) } : {}),
  });
  clearCache(`tanks:${uid}`);
  clearCache(`tank:${uid}:${tankId}`);
}

export async function deleteTank(uid, tankId) {
  const history = collection(tankRef(uid, tankId), 'simulationHistory');
  const snapshot = await getDocs(history);
  await Promise.all(snapshot.docs.map((item) => deleteDoc(item.ref)));
  await deleteDoc(tankRef(uid, tankId));
  clearCache(`tanks:${uid}`);
  clearCache(`tank:${uid}:${tankId}`);
}

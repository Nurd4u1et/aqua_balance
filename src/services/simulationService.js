import { collection, doc, getDocs, orderBy, query, serverTimestamp, writeBatch } from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase.js';
import { postJson } from './apiClient.js';

export async function runSimulation(payload) {
  const response = await postJson('/api/simulations/run', payload);
  return response.data;
}

function tankRef(uid, tankId) {
  if (!db || !isFirebaseConfigured) throw new Error('Firebase is not configured.');
  return doc(db, 'users', uid, 'tanks', tankId);
}

export async function saveSimulation(uid, tankId, result, tankRevision) {
  const ref = tankRef(uid, tankId);
  const batch = writeBatch(db);
  const historyRef = doc(collection(ref, 'simulationHistory'));
  batch.set(historyRef, { ...result, tankRevision, createdAt: serverTimestamp() });
  batch.update(ref, {
    lastSimulation: { score: result.score, grade: result.grade, tankRevision, simulationId: historyRef.id },
    updatedAt: serverTimestamp(),
  });
  await batch.commit();
  return historyRef.id;
}

export async function getSimulationHistory(uid, tankId) {
  const history = collection(tankRef(uid, tankId), 'simulationHistory');
  const snapshot = await getDocs(query(history, orderBy('createdAt', 'desc')));
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
}


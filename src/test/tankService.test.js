import { beforeEach, describe, expect, it, vi } from 'vitest';

const firestore = vi.hoisted(() => ({
  collection: vi.fn((...parts) => ({ kind: 'collection', parts })),
  doc: vi.fn((...parts) => ({ kind: 'document', id: typeof parts.at(-1) === 'string' ? parts.at(-1) : 'generated-tank', parts })),
  deleteDoc: vi.fn(),
  getDoc: vi.fn(),
  getDocs: vi.fn(),
  increment: vi.fn((value) => ({ increment: value })),
  serverTimestamp: vi.fn(() => 'server-timestamp'),
  setDoc: vi.fn(),
  updateDoc: vi.fn(),
}));

vi.mock('firebase/firestore', () => firestore);
vi.mock('../services/firebase.js', () => ({ db: { id: 'test-db' }, isFirebaseConfigured: true }));

import { createTank, deleteTank, updateTank } from '../services/tankService.js';

beforeEach(() => {
  Object.values(firestore).forEach((mock) => { if (typeof mock.mockClear === 'function') mock.mockClear(); });
});

describe('tank Firestore service', () => {
  it('creates tanks with server timestamps and an initial revision', async () => {
    const id = await createTank('user-1', { name: 'Study tank', stock: [] });
    expect(id).toBe('generated-tank');
    expect(firestore.setDoc).toHaveBeenCalledWith(expect.any(Object), expect.objectContaining({
      name: 'Study tank', tankRevision: 0, lastSimulation: null,
      createdAt: 'server-timestamp', updatedAt: 'server-timestamp',
    }));
  });

  it('increments tankRevision when settings or stock change', async () => {
    await updateTank('user-1', 'tank-1', { stock: [{ speciesId: 78, name: 'Butterfly Fish', quantity: 1 }] });
    expect(firestore.updateDoc).toHaveBeenCalledWith(expect.any(Object), expect.objectContaining({
      tankRevision: { increment: 1 }, updatedAt: 'server-timestamp',
    }));
  });

  it('deletes history documents before deleting the tank', async () => {
    firestore.getDocs.mockResolvedValue({ docs: [{ ref: { id: 'history-1' } }] });
    await deleteTank('user-1', 'tank-1');
    expect(firestore.deleteDoc.mock.calls.map(([ref]) => ref.id)).toEqual(['history-1', 'tank-1']);
  });
});

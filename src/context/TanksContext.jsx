import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../hooks/useAuth.js';

const TanksContext = createContext(null);

export function TanksProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const [tanks, setTanks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const reload = useCallback(async (force = false) => {
    if (!user) { setTanks([]); return []; }
    setLoading(true);
    setError('');
    try {
      const service = await import('../services/tankService.js');
      const next = await service.getTanks(user.uid, { force });
      setTanks(next);
      return next;
    } catch (loadError) {
      setError(loadError.message);
      throw loadError;
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { setTanks([]); setLoading(false); return; }
    reload().catch(() => {});
  }, [user, authLoading, reload]);

  const create = useCallback(async (values) => {
    if (!user) throw new Error('Sign in to save an aquarium.');
    const service = await import('../services/tankService.js');
    const id = await service.createTank(user.uid, values);
    await reload(true);
    return id;
  }, [user, reload]);

  const update = useCallback(async (tankId, values) => {
    if (!user) throw new Error('Sign in to edit an aquarium.');
    const service = await import('../services/tankService.js');
    await service.updateTank(user.uid, tankId, values);
    await reload(true);
  }, [user, reload]);

  const remove = useCallback(async (tankId) => {
    if (!user) throw new Error('Sign in to delete an aquarium.');
    const service = await import('../services/tankService.js');
    await service.deleteTank(user.uid, tankId);
    await reload(true);
  }, [user, reload]);

  const value = useMemo(() => ({ tanks, loading, error, reload, create, update, remove }), [tanks, loading, error, reload, create, update, remove]);
  return <TanksContext.Provider value={value}>{children}</TanksContext.Provider>;
}

export function useTanks() {
  const context = useContext(TanksContext);
  if (!context) throw new Error('useTanks must be used inside TanksProvider');
  return context;
}

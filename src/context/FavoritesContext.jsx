import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../hooks/useAuth.js';
import { clearGuestFavorites, getGuestFavorites, saveGuestFavorites } from '../services/guestStorage.js';

const FavoritesContext = createContext(null);

export function FavoritesProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const [favoriteIds, setFavoriteIds] = useState(() => getGuestFavorites());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (authLoading) return undefined;
    if (!user) {
      setFavoriteIds(getGuestFavorites());
      setLoading(false);
      return undefined;
    }

    let active = true;
    setLoading(true);
    setError('');
    const guestIds = getGuestFavorites();
    import('../services/favoritesService.js')
      .then(async (service) => {
        const accountIds = await service.getUserFavorites(user.uid);
        await service.mergeGuestFavorites(user.uid, guestIds);
        if (!active) return;
        const merged = [...new Set([...accountIds, ...guestIds])];
        setFavoriteIds(merged);
        clearGuestFavorites();
      })
      .catch((loadError) => {
        if (active) setError(loadError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [user, authLoading]);

  const toggleFavorite = useCallback(async (speciesId) => {
    const id = String(speciesId);
    const currentlySaved = favoriteIds.includes(id);
    const next = currentlySaved ? favoriteIds.filter((item) => item !== id) : [...favoriteIds, id];
    setFavoriteIds(next);
    setError('');
    try {
      if (user) {
        const service = await import('../services/favoritesService.js');
        if (currentlySaved) await service.removeUserFavorite(user.uid, id);
        else await service.saveUserFavorite(user.uid, id);
      } else {
        saveGuestFavorites(next);
      }
    } catch (saveError) {
      setFavoriteIds(favoriteIds);
      setError(saveError.message);
      throw saveError;
    }
  }, [favoriteIds, user]);

  const value = useMemo(() => ({
    favoriteIds,
    loading,
    error,
    isFavorite: (id) => favoriteIds.includes(String(id)),
    toggleFavorite,
  }), [favoriteIds, loading, error, toggleFavorite]);

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error('useFavorites must be used inside FavoritesProvider');
  return context;
}

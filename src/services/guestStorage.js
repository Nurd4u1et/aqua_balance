const FAVORITES_KEY = 'aquabalance.guestFavorites';

export function getGuestFavorites() {
  try {
    const value = JSON.parse(window.localStorage.getItem(FAVORITES_KEY) || '[]');
    return Array.isArray(value) ? [...new Set(value.map(String))] : [];
  } catch {
    return [];
  }
}

export function saveGuestFavorites(ids) {
  window.localStorage.setItem(FAVORITES_KEY, JSON.stringify([...new Set(ids.map(String))]));
}

export function clearGuestFavorites() {
  window.localStorage.removeItem(FAVORITES_KEY);
}

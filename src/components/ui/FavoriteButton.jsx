import { useState } from 'react';
import { useFavorites } from '../../hooks/useFavorites.js';
import styles from './FavoriteButton.module.css';

export function FavoriteButton({ speciesId, compact = false }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const saved = isFavorite(speciesId);

  async function handleClick() {
    setError('');
    setPending(true);
    try { await toggleFavorite(speciesId); }
    catch { setError('Could not save this favorite. Try again.'); }
    finally { setPending(false); }
  }

  return (
    <span className={`${styles.wrapper} ${compact ? styles.compact : ''}`}>
      <button type="button" className={saved ? styles.saved : ''} onClick={handleClick} disabled={pending} aria-busy={pending} aria-pressed={saved} aria-label={saved ? 'Remove from favorites' : 'Save to favorites'}>
        <span aria-hidden="true">{saved ? '♥' : '♡'}</span>{!compact && <span>{saved ? 'Saved' : 'Save species'}</span>}
      </button>
      {error && <span className={styles.error} role="status">{error}</span>}
    </span>
  );
}

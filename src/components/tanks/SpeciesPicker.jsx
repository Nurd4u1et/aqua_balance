import { useEffect, useState } from 'react';
import { useDebounce } from '../../hooks/useDebounce.js';
import { getSpecies } from '../../services/speciesService.js';
import styles from './SpeciesPicker.module.css';

export function SpeciesPicker({ onChoose, disabled = false, initialSearch = '' }) {
  const [search, setSearch] = useState(initialSearch);
  const [quantity, setQuantity] = useState(1);
  const [response, setResponse] = useState({ data: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryKey, setRetryKey] = useState(0);
  const debouncedSearch = useDebounce(search, 400);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setLoading(true);
    setError('');
    getSpecies({ q: debouncedSearch, page: 1, pageSize: 8, sort: 'name', order: 'asc' }, { signal: controller.signal })
      .then((result) => { if (active) setResponse(result); })
      .catch((requestError) => { if (active && requestError.name !== 'AbortError') setError(requestError.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; controller.abort(); };
  }, [debouncedSearch, retryKey]);

  return (
    <section className={styles.picker} aria-label="Add a species">
      <div className={styles.header}><div><p>CHOOSE RESIDENTS</p><h3>Add species to this tank</h3></div><label>Quantity<input type="number" min="1" max="500" value={quantity} onChange={(event) => setQuantity(event.target.value)} /></label></div>
      <label className={styles.search}>Search the catalog<input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Type a species name…" /></label>
      {loading && <p className={styles.message}>Searching the species catalog…</p>}
      {error && <p className={styles.error} role="alert">{error} <button type="button" onClick={() => setRetryKey((value) => value + 1)}>Retry</button></p>}
      {!loading && !error && response.data.length === 0 && <p className={styles.message}>No species match this search.</p>}
      <ul className={styles.results}>
        {!loading && !error && response.data.map((species) => <li key={species.id}><div><strong>{species.name}</strong><span>{species.category} · {species.water} · min. {species.minTankLiters} L</span></div><button type="button" onClick={() => onChoose(species, quantity)} disabled={disabled || !Number.isInteger(Number(quantity)) || Number(quantity) < 1}>Add</button></li>)}
      </ul>
    </section>
  );
}

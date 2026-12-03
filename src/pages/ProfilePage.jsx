import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { SpeciesCard } from '../components/species/SpeciesCard.jsx';
import { Spinner } from '../components/ui/Spinner.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useFavorites } from '../hooks/useFavorites.js';
import { useTanks } from '../hooks/useTanks.js';
import { useFetch } from '../hooks/useFetch.js';
import { getSpeciesDetails } from '../services/speciesService.js';
import styles from './ProfilePage.module.css';

export default function ProfilePage() {
  const { user } = useAuth();
  const { tanks } = useTanks();
  const { favoriteIds, loading: favoritesLoading, error: favoritesError } = useFavorites();
  const favoriteKey = useMemo(() => [...favoriteIds].sort().join(','), [favoriteIds]);
  const loadFavorites = useCallback(async ({ signal }) => {
    const ids = favoriteKey ? favoriteKey.split(',') : [];
    const results = await Promise.allSettled(ids.map((id) => getSpeciesDetails(id, { signal })));
    return results.flatMap((result) => result.status === 'fulfilled' && result.value.data ? [result.value.data] : []);
  }, [favoriteKey]);
  const species = useFetch(loadFavorites, [loadFavorites]);
  const tankKey = useMemo(() => tanks.map((tank) => tank.id).sort().join(','), [tanks]);
  const loadHistory = useCallback(async () => {
    if (!user || !tankKey) return [];
    const service = await import('../services/simulationService.js');
    const ids = tankKey.split(',');
    const results = await Promise.allSettled(ids.map((tankId) => service.getSimulationHistory(user.uid, tankId)));
    return results.flatMap((result, index) => result.status === 'fulfilled'
      ? result.value.map((entry) => ({ ...entry, tankId: ids[index], tankName: tanks.find((tank) => tank.id === ids[index])?.name }))
      : []).sort((first, second) => (second.createdAt?.toMillis?.() || 0) - (first.createdAt?.toMillis?.() || 0));
  }, [user, tankKey, tanks]);
  const history = useFetch(loadHistory, [loadHistory]);
  const joined = user?.metadata?.creationTime ? new Date(user.metadata.creationTime).toLocaleDateString() : '—';

  return (
    <section className={styles.page}>
      <header className={styles.profile}>
        <div className={styles.avatar} aria-hidden="true">{(user?.displayName || user?.email || 'A').slice(0, 1).toUpperCase()}</div>
        <div><p className={styles.eyebrow}>YOUR PROFILE</p><h1>{user?.displayName || 'Aquarium planner'}</h1><p>{user?.email}</p></div>
        <Link to="/tanks">My tanks →</Link>
      </header>
      <div className={styles.account}><div><span>MEMBER SINCE</span><strong>{joined}</strong></div><div><span>SAVED SPECIES</span><strong>{favoriteIds.length}</strong></div><div><span>ACCOUNT</span><strong>Email and password</strong></div></div>
      <section className={styles.favorites}>
        <div className={styles.sectionHeader}><div><p className={styles.eyebrow}>YOUR SHORTLIST</p><h2>Favorite species</h2></div><Link to="/species">Explore the catalog →</Link></div>
        {(favoritesLoading || species.loading) && <div className={styles.loading}><Spinner label="Loading your favorites" /></div>}
        {favoritesError && <p className={styles.error} role="alert">Some favorites may not have synced: {favoritesError}</p>}
        {!favoritesLoading && !species.loading && !favoriteIds.length && <div className={styles.empty}><h3>Keep interesting species close.</h3><p>Save species from the catalog to build a shortlist for your aquariums.</p><Link to="/species">Browse species →</Link></div>}
        {!favoritesLoading && !species.loading && favoriteIds.length > 0 && species.data.length === 0 && <p className={styles.error} role="alert">Your favorites are saved, but their species details could not be loaded.</p>}
        {!!species.data?.length && <div className={styles.grid}>{species.data.map((item) => <SpeciesCard key={item.id} species={item} />)}</div>}
      </section>
      <section className={styles.history}>
        <div className={styles.sectionHeader}><div><p className={styles.eyebrow}>SAVED ANALYSES</p><h2>Simulation history</h2></div></div>
        {history.loading && <div className={styles.loading}><Spinner label="Loading saved simulations" /></div>}
        {history.error && <p className={styles.error} role="alert">Could not load all simulation history: {history.error.message}</p>}
        {!history.loading && !history.error && !history.data?.length && <p className={styles.emptyHistory}>Saved simulation results will appear here after you run an aquarium analysis.</p>}
        {!!history.data?.length && <ul className={styles.historyList}>{history.data.slice(0, 10).map((entry) => <li key={`${entry.tankId}-${entry.id}`}><Link to={`/tanks/${entry.tankId}`}><span>{entry.tankName || 'Aquarium'}</span><strong>{entry.score}/100 · Grade {entry.grade}</strong><small>{entry.createdAt?.toDate?.().toLocaleDateString() || 'Saved'}</small><i aria-hidden="true">→</i></Link></li>)}</ul>}
      </section>
    </section>
  );
}

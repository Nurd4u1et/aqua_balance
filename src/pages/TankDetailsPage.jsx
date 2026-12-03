import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useTanks } from '../hooks/useTanks.js';
import { useAuth } from '../hooks/useAuth.js';
import { useSimulation } from '../hooks/useSimulation.js';
import { useOnlineStatus } from '../hooks/useOnlineStatus.js';
import { Spinner } from '../components/ui/Spinner.jsx';
import { TankStock } from '../components/tanks/TankStock.jsx';
import { TankSimulation } from '../components/tanks/TankSimulation.jsx';
import { SimulationHistory } from '../components/tanks/SimulationHistory.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { getSimulationHistory } from '../services/simulationService.js';
import { getSpeciesDetails } from '../services/speciesService.js';
import { validateStockEntry } from '../utils/validation.js';
import styles from './TankDetailsPage.module.css';

const emptyTank = { id: '', stock: [], tankRevision: 0 };

export default function TankDetailsPage() {
  const { tankId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { tanks, loading, error, remove, update, reload } = useTanks();
  const { user } = useAuth();
  const online = useOnlineStatus();
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [stockPending, setStockPending] = useState(false);
  const [stockError, setStockError] = useState('');
  const tank = tanks.find((item) => item.id === tankId);
  const simulation = useSimulation(tank || emptyTank);
  const loadHistory = useCallback(() => user ? getSimulationHistory(user.uid, tankId) : Promise.resolve([]), [user, tankId]);
  const history = useFetch(loadHistory, [loadHistory, simulation.saved]);

  useEffect(() => { if (simulation.saved) reload(true).catch(() => {}); }, [simulation.saved, reload]);

  async function deleteTank() {
    if (!window.confirm(`Delete “${tank.name}” and its saved simulation history?`)) return;
    setDeleting(true);
    setDeleteError('');
    try { await remove(tank.id); navigate('/tanks'); }
    catch (removeError) { setDeleteError(removeError.message); }
    finally { setDeleting(false); }
  }

  async function addSpecies(species, quantity) {
    const existingStock = tank?.stock || [];
    const validation = validateStockEntry(species.id, quantity, existingStock);
    if (!Object.values(validation).every(Boolean)) {
      setStockError(!validation.unique ? 'This species is already in the aquarium.' : 'Choose a valid positive quantity.');
      return;
    }
    setStockPending(true);
    setStockError('');
    try {
      const response = await getSpeciesDetails(species.id);
      if (!response?.data?.id) throw new Error('That species could not be confirmed by the catalog API.');
      await update(tank.id, { stock: [...existingStock, { speciesId: response.data.id, name: response.data.name, quantity: Number(quantity) }] });
    } catch (saveError) { setStockError(saveError.message); }
    finally { setStockPending(false); }
  }

  async function changeQuantity(entry, difference) {
    const stock = (tank.stock || []).map((item) => item.speciesId === entry.speciesId ? { ...item, quantity: item.quantity + difference } : item);
    setStockPending(true);
    setStockError('');
    try { await update(tank.id, { stock }); }
    catch (saveError) { setStockError(saveError.message); }
    finally { setStockPending(false); }
  }

  async function removeSpecies(entry) {
    if (!window.confirm(`Remove ${entry.name} from this aquarium?`)) return;
    setStockPending(true);
    setStockError('');
    try { await update(tank.id, { stock: tank.stock.filter((item) => item.speciesId !== entry.speciesId) }); }
    catch (saveError) { setStockError(saveError.message); }
    finally { setStockPending(false); }
  }

  if (loading) return <div className={styles.loading}><Spinner label="Loading aquarium" /></div>;
  if (error) return <section className={styles.page}><p className={styles.eyebrow}>COULDN’T LOAD THIS AQUARIUM</p><h1>Try again in a moment.</h1><p>{error}</p><Link to="/tanks">Back to tanks →</Link></section>;
  if (!tank) return <section className={styles.page}><p className={styles.eyebrow}>AQUARIUM NOT FOUND</p><h1>This tank may have been removed.</h1><Link to="/tanks">Back to tanks →</Link></section>;

  return (
    <article className={styles.page}>
      <Link className={styles.back} to="/tanks">← All tanks</Link>
      {location.state?.saved && <p className={styles.success} role="status">Aquarium settings saved.</p>}
      <header className={styles.header}>
        <div><p className={styles.eyebrow}>{tank.waterType} · {tank.volumeLiters} L</p><h1>{tank.name}</h1><p>{tank.temperature}°C <i>·</i> pH {tank.ph} <i>·</i> Filter {tank.filterLevel}/5</p></div>
        <div className={styles.actions}><Link to={`/tanks/${tank.id}/edit`}>Edit settings</Link><button type="button" onClick={deleteTank} disabled={deleting}>{deleting ? 'Deleting…' : 'Delete tank'}</button></div>
      </header>
      {deleteError && <p className={styles.error} role="alert">{deleteError}</p>}
      <section className={styles.stock}>
        <div className={styles.sectionHeader}><div><p className={styles.eyebrow}>LIVING IN THIS HABITAT</p><h2>Species stock</h2></div><Link to="/species">Browse species →</Link></div>
        <TankStock
          stock={tank.stock || []}
          pending={stockPending}
          error={stockError}
          initialSpeciesId={location.state?.pendingSpeciesId}
          onAdd={addSpecies}
          onQuantity={changeQuantity}
          onRemove={removeSpecies}
        />
      </section>
      <TankSimulation
        tank={tank}
        result={simulation.result || history.data?.[0] || null}
        running={simulation.running}
        saving={simulation.saving}
        saved={simulation.saved}
        error={!online ? '' : simulation.error}
        saveError={simulation.saveError}
        onRun={simulation.run}
        onSaveAgain={simulation.saveAgain}
        online={online}
      />
      <SimulationHistory history={history.data || []} currentResult={simulation.result || history.data?.[0]} loading={history.loading} error={history.error?.message} onRetry={history.retry} />
    </article>
  );
}

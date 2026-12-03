import { Link, useSearchParams } from 'react-router-dom';
import { TankCard } from '../components/tanks/TankCard.jsx';
import { ErrorState } from '../components/ui/ErrorState.jsx';
import { Spinner } from '../components/ui/Spinner.jsx';
import { useTanks } from '../hooks/useTanks.js';
import styles from './TanksPage.module.css';

export default function TanksPage() {
  const { tanks, loading, error, reload } = useTanks();
  const [searchParams, setSearchParams] = useSearchParams();
  const waterType = searchParams.get('waterType') || 'all';
  const grade = searchParams.get('grade') || 'all';
  const visibleTanks = tanks.filter((tank) => {
    const matchesWater = waterType === 'all' || tank.waterType === waterType;
    const matchesGrade = grade === 'all' || (tank.lastSimulation?.grade === grade && tank.lastSimulation?.tankRevision === tank.tankRevision);
    return matchesWater && matchesGrade;
  });
  function setFilter(key, value) {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      if (value === 'all') next.delete(key);
      else next.set(key, value);
      return next;
    });
  }
  return (
    <section className={styles.page}>
      <header className={styles.header}>
        <div><p className={styles.eyebrow}>YOUR AQUARIUM PLANS</p><h1>Tanks you’re caring for.</h1><p>Keep each habitat’s settings and ecosystem analysis together.</p></div>
        <div className={styles.headerActions}><label>Water type<select value={waterType} onChange={(event) => setFilter('waterType', event.target.value)}><option value="all">All tanks</option><option value="freshwater">Freshwater</option><option value="saltwater">Saltwater</option><option value="brackish">Brackish</option></select></label><label>Simulation grade<select value={grade} onChange={(event) => setFilter('grade', event.target.value)}><option value="all">All grades</option>{['A', 'B', 'C', 'D', 'F'].map((value) => <option key={value}>{value}</option>)}</select></label><Link className={styles.add} to="/tanks/new">Create a tank <span aria-hidden="true">+</span></Link></div>
      </header>
      {loading && <div className={styles.loading}><Spinner label="Loading your aquariums" /></div>}
      {!loading && error && <ErrorState error={{ message: error }} onRetry={() => reload(true)} />}
      {!loading && !error && tanks.length === 0 && <div className={styles.empty}><span>01</span><h2>Your first aquarium starts here.</h2><p>Add a few basic settings first. You can add species and run an ecosystem analysis afterward.</p><Link to="/tanks/new">Create your first aquarium →</Link></div>}
      {!loading && !error && tanks.length > 0 && visibleTanks.length === 0 && <div className={styles.empty}><span>FILTER</span><h2>No tanks match these filters.</h2><p>Choose different settings or clear the filters.</p><button type="button" onClick={() => setSearchParams({})}>Show all tanks</button></div>}
      {!loading && !error && visibleTanks.length > 0 && <div className={styles.grid}>{visibleTanks.map((tank) => <TankCard key={tank.id} tank={tank} />)}</div>}
    </section>
  );
}

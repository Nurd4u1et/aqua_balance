import { useCallback, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useTanks } from '../hooks/useTanks.js';
import { useFetch } from '../hooks/useFetch.js';
import { getSpeciesDetails } from '../services/speciesService.js';
import { calculateDashboardStats } from '../utils/calculations.js';
import { Spinner } from '../components/ui/Spinner.jsx';
import styles from './DashboardPage.module.css';

const colors = ['#168c88', '#66b7aa', '#9acfc1', '#d2e7dd', '#578da0', '#b8a174'];

export default function DashboardPage() {
  const { tanks, loading, error } = useTanks();
  const navigate = useNavigate();
  const [waterFilter, setWaterFilter] = useState('all');
  const visibleTanks = waterFilter === 'all' ? tanks : tanks.filter((tank) => tank.waterType === waterFilter);
  const speciesKey = useMemo(() => [...new Set(visibleTanks.flatMap((tank) => (tank.stock || []).map((item) => String(item.speciesId))))].sort().join(','), [visibleTanks]);
  const loadSpecies = useCallback(async ({ signal }) => {
    const ids = speciesKey ? speciesKey.split(',') : [];
    const details = await Promise.allSettled(ids.map((id) => getSpeciesDetails(id, { signal })));
    return details.reduce((result, item, index) => {
      if (item.status === 'fulfilled' && item.value.data) {
        result.prices[ids[index]] = item.value.data.priceUsd;
        result.species[ids[index]] = item.value.data;
      }
      return result;
    }, { prices: {}, species: {} });
  }, [speciesKey]);
  const species = useFetch(loadSpecies, [loadSpecies]);
  const stats = calculateDashboardStats(visibleTanks, species.data?.prices || {}, species.data?.species || {});
  const waterData = Object.entries(stats.tanksByWater).map(([name, value]) => ({ name, value }));
  const gradeData = Object.entries(stats.tanksByGrade).map(([grade, value]) => ({ grade, value }));
  const categoryData = Object.entries(stats.speciesCategories).map(([name, value]) => ({ name, value }));

  if (loading) return <div className={styles.loading}><Spinner label="Loading your dashboard" /></div>;

  return (
    <section className={styles.page}>
      <header className={styles.header}><div><p className={styles.eyebrow}>AQUABALANCE · YOUR OVERVIEW</p><h1>Good habitats start<br />with good observations.</h1><p>Your saved aquariums and their latest verified simulation results.</p></div><div className={styles.headerActions}><label>Water type<select value={waterFilter} onChange={(event) => setWaterFilter(event.target.value)}><option value="all">All water types</option><option value="freshwater">Freshwater</option><option value="saltwater">Saltwater</option><option value="brackish">Brackish</option></select></label><Link to="/tanks/new">Create aquarium <span>+</span></Link></div></header>
      {error && <p className={styles.error} role="alert">{error}</p>}
      {!tanks.length && <div className={styles.empty}><span>01 / GET STARTED</span><h2>Your first aquarium will bring the dashboard to life.</h2><p>Create a tank, add a few species, and run a simulation to see real health scores and water-quality forecasts here.</p><Link to="/tanks/new">Create your first aquarium →</Link></div>}
      {!!tanks.length && <>
        <div className={styles.stats}>
          <article><span>YOUR TANKS</span><strong>{stats.totalTanks}</strong><Link to="/tanks">View all →</Link></article>
          <article><span>AVERAGE CURRENT HEALTH</span><strong>{stats.averageHealth === null ? '—' : `${stats.averageHealth}/100`}</strong><small>{stats.averageHealth === null ? 'Run a current simulation to calculate this.' : 'Only simulations matching each tank revision.'}</small></article>
          <article><span>ANIMALS AND PLANTS</span><strong>{stats.totalAnimals}</strong><small>Quantity across all saved tanks.</small></article>
          <article><span>ESTIMATED STOCK COST</span><strong>{species.loading ? '…' : `$${stats.estimatedCost.toFixed(2)}`}</strong><small>{stats.unpricedSpecies ? `${stats.unpricedSpecies} items not priced yet.` : 'Based on current species catalog prices.'}</small></article>
        </div>
        {stats.bestTank && <Link className={styles.best} to={`/tanks/${stats.bestTank.id}`}><span>BEST CURRENT SCORE</span><strong>{stats.bestTank.name}</strong><b>{stats.bestTank.lastSimulation.score}/100 · Grade {stats.bestTank.lastSimulation.grade} →</b></Link>}
        <div className={styles.charts}>
          <section className={styles.chartCard}><div><p className={styles.eyebrow}>HABITAT MIX</p><h2>Tanks by water type</h2><span>Choose a segment to open that group.</span></div>
            <div className={styles.chart}><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={waterData} dataKey="value" nameKey="name" innerRadius="56%" outerRadius="82%" paddingAngle={3}>
              {waterData.map((entry, index) => <Cell key={entry.name} fill={colors[index % colors.length]} onClick={() => navigate(`/tanks?waterType=${encodeURIComponent(entry.name)}`)} cursor="pointer" />)}
            </Pie><Tooltip /></PieChart></ResponsiveContainer></div>
            <div className={styles.legend}>{waterData.map((entry, index) => <button type="button" key={entry.name} onClick={() => navigate(`/tanks?waterType=${encodeURIComponent(entry.name)}`)}><i style={{ background: colors[index % colors.length] }} />{entry.name} <b>{entry.value}</b></button>)}</div>
          </section>
          <section className={styles.chartCard}><div><p className={styles.eyebrow}>CURRENT SIMULATIONS</p><h2>Tanks by grade</h2><span>Outdated runs are excluded.</span></div>
            {gradeData.length ? <div className={styles.chart}><ResponsiveContainer width="100%" height="100%"><BarChart data={gradeData} margin={{ top: 12, right: 12, left: -18, bottom: 0 }}><CartesianGrid stroke="var(--border)" vertical={false} /><XAxis dataKey="grade" tick={{ fill: 'var(--muted)', fontSize: 11 }} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={{ fill: 'var(--muted)', fontSize: 10 }} axisLine={false} tickLine={false} /><Tooltip /><Bar dataKey="value" name="Tanks" radius={[6, 6, 0, 0]} cursor="pointer">{gradeData.map((entry, index) => <Cell key={entry.grade} fill={colors[index % colors.length]} onClick={() => navigate(`/tanks?grade=${entry.grade}`)} cursor="pointer" />)}</Bar></BarChart></ResponsiveContainer></div> : <p className={styles.noData}>Run a simulation to build the grade breakdown.</p>}
          </section>
          <section className={styles.chartCard}><div><p className={styles.eyebrow}>SPECIES MIX</p><h2>Residents by category</h2><span>Tap a category to explore more.</span></div>
            {categoryData.length ? <div className={styles.categoryList}>{categoryData.map((entry) => <Link to={`/species?category=${encodeURIComponent(entry.name)}`} key={entry.name}><span>{entry.name}</span><i><b style={{ width: `${Math.min(100, entry.value / Math.max(...categoryData.map((item) => item.value)) * 100)}%` }} /></i><strong>{entry.value}</strong></Link>)}</div> : <p className={styles.noData}>Add species to your tanks to see this breakdown.</p>}
          </section>
        </div>
      </>}
    </section>
  );
}

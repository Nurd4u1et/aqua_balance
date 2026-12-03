import { BreakdownChart } from '../charts/BreakdownChart.jsx';
import { HealthGauge } from '../charts/HealthGauge.jsx';
import { TimelineChart } from '../charts/TimelineChart.jsx';
import styles from './TankSimulation.module.css';

const severityOrder = ['critical', 'warning', 'info'];

export function TankSimulation({ tank, result, running, saving, saved, error, saveError, onRun, onSaveAgain, online }) {
  const outdated = result && result.tankRevision !== (tank.tankRevision || 0);
  const groupedIssues = severityOrder.map((severity) => ({ severity, issues: (result?.issues || []).filter((issue) => issue.severity === severity) })).filter((group) => group.issues.length);

  return (
    <section className={styles.section}>
      <header className={styles.header}><div><p>ECOSYSTEM ANALYSIS</p><h2>Simulate this aquarium.</h2><span>The API evaluates species compatibility, water conditions, stocking, and care.</span></div>
        <button type="button" onClick={onRun} disabled={!online || running || !(tank.stock || []).length}>{running ? 'Running simulation…' : 'Run simulation'}</button>
      </header>
      {!online && <p className={styles.offline} role="status">A new simulation needs an internet connection. Previously saved results remain available below.</p>}
      {error && <p className={styles.error} role="alert">{error}</p>}
      {result && <>
        {outdated && <p className={styles.outdated} role="status">These results use an earlier tank revision. Run a new simulation for the current settings.</p>}
        <div className={styles.overview}><HealthGauge score={result.score} grade={result.grade} /><BreakdownChart breakdown={result.breakdown} />
          <section className={styles.stocking}><p>STOCKING ASSESSMENT</p><strong>{Math.round((result.stocking?.ratio || 0) * 100)}%</strong><span>{result.stocking?.loadCm} cm used of {result.stocking?.capacityCm} cm capacity</span>{result.stocking?.plantBonusPct > 0 && <small>Plant bonus: {result.stocking.plantBonusPct}%</small>}</section>
        </div>
        {groupedIssues.length ? <section className={styles.issues}><p className={styles.label}>COMPATIBILITY AND CARE ISSUES</p>{groupedIssues.map(({ severity, issues }) => <div className={styles.issueGroup} key={severity}><h3>{severity}</h3><ul>{issues.map((issue) => <li key={issue.code}>{issue.message}</li>)}</ul></div>)}</section> : <p className={styles.clear}>No compatibility or care issues were reported for this setup.</p>}
        {!!result.recommendations?.length && <section className={styles.recommendations}><p className={styles.label}>RECOMMENDATIONS</p><ul>{result.recommendations.map((recommendation) => <li key={recommendation}>{recommendation}</li>)}</ul></section>}
        {!!result.perSpecies?.length && <section className={styles.species}><p className={styles.label}>INDIVIDUAL SPECIES VERDICTS</p><ul>{result.perSpecies.map((item) => <li key={item.speciesId}><div><strong>{item.name}</strong><span>{item.category} · quantity {item.quantity}</span></div><span className={`${styles.verdict} ${styles[item.verdict] || ''}`}>{item.verdict}</span></li>)}</ul></section>}
        {!!result.timeline?.length && <TimelineChart timeline={result.timeline} />}
        <div className={styles.saveStatus} aria-live="polite">
          {saving && <span>Saving this result…</span>}
          {!saving && saved && <span className={styles.saved}>Simulation and history saved.</span>}
          {!saving && saveError && <span className={styles.error}>Simulation finished, but saving failed: {saveError} <button type="button" onClick={onSaveAgain}>Save this result again</button></span>}
        </div>
      </>}
    </section>
  );
}

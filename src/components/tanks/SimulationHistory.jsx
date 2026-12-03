import { useState } from 'react';
import styles from './SimulationHistory.module.css';

export function SimulationHistory({ history = [], currentResult, loading, error, onRetry }) {
  const [comparisonId, setComparisonId] = useState('');
  const comparison = history.find((entry) => entry.id === comparisonId);
  const difference = comparison && currentResult ? currentResult.score - comparison.score : null;

  return (
    <section className={styles.section}>
      <div className={styles.heading}><div><p>PREVIOUS RESULTS</p><h2>Simulation history</h2></div><span>{history.length} saved</span></div>
      {loading && <p className={styles.message}>Loading saved runs…</p>}
      {error && <div className={styles.message} role="alert">{error} <button type="button" onClick={onRetry}>Retry</button></div>}
      {!loading && !error && !history.length && <p className={styles.message}>Successful simulations will be saved here for comparison.</p>}
      {!!history.length && <ul className={styles.list}>{history.slice(0, 8).map((entry) => {
        const date = entry.createdAt?.toDate?.().toLocaleDateString() || 'Saved result';
        return <li key={entry.id}>
          <div><strong>{entry.score}/100 · Grade {entry.grade}</strong><span>{date} · Revision {entry.tankRevision}</span></div>
          {currentResult && <button type="button" onClick={() => setComparisonId(comparisonId === entry.id ? '' : entry.id)}>{comparisonId === entry.id ? 'Hide comparison' : 'Compare'}</button>}
        </li>;
      })}</ul>}
      {comparison && difference !== null && <p className={styles.comparison}>Current result is <strong>{difference > 0 ? `${difference} points higher` : difference < 0 ? `${Math.abs(difference)} points lower` : 'the same score'}</strong> than this saved run.</p>}
    </section>
  );
}

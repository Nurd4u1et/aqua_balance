import styles from './BreakdownChart.module.css';

const labels = { temperature: 'Temperature', ph: 'pH', stocking: 'Stocking', compatibility: 'Compatibility', care: 'Care' };

export function BreakdownChart({ breakdown = {} }) {
  return (
    <section className={styles.card} aria-label="Simulation score breakdown">
      <p className={styles.eyebrow}>SCORE BREAKDOWN</p>
      <div className={styles.rows}>{Object.entries(labels).map(([key, label]) => {
        const value = Math.max(0, Math.min(100, Number(breakdown[key]) || 0));
        return <div className={styles.row} key={key}><div><span>{label}</span><strong>{value}</strong></div><div className={styles.track}><i style={{ width: `${value}%` }} /></div></div>;
      })}</div>
    </section>
  );
}

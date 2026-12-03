import styles from './HealthGauge.module.css';

export function HealthGauge({ score, grade }) {
  const safeScore = Math.min(100, Math.max(0, Number(score) || 0));
  return (
    <div className={styles.card}>
      <div className={styles.gauge} style={{ '--score': `${safeScore * 3.6}deg` }} role="img" aria-label={`Health score ${safeScore} out of 100, grade ${grade}`}>
        <div className={styles.center}><strong>{safeScore}</strong><span>/ 100</span></div>
      </div>
      <p>ECOSYSTEM HEALTH</p><strong className={styles.grade}>Grade {grade}</strong>
    </div>
  );
}

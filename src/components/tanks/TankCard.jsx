import { Link } from 'react-router-dom';
import styles from './TankCard.module.css';

export function TankCard({ tank }) {
  const simulation = tank.lastSimulation;
  const hasCurrentSimulation = simulation && simulation.tankRevision === tank.tankRevision;
  const animalCount = (tank.stock || []).reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  return (
    <article className={styles.card}>
      <Link to={`/tanks/${tank.id}`} className={styles.link}>
        <div className={styles.top}><span>{tank.waterType}</span><span>{tank.volumeLiters} L</span></div>
        <h2>{tank.name}</h2>
        <p className={styles.settings}>{tank.temperature}°C <i>·</i> pH {tank.ph} <i>·</i> Filter {tank.filterLevel}/5</p>
        <div className={styles.bottom}>
          <span>{animalCount} {animalCount === 1 ? 'animal' : 'animals'}</span>
          {hasCurrentSimulation ? <strong>{simulation.score}/100 <small>Grade {simulation.grade}</small></strong> : <span className={styles.pending}>{simulation ? 'Plan changed · rerun simulation' : 'Not simulated yet'}</span>}
        </div>
      </Link>
    </article>
  );
}

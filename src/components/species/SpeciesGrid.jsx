import { SpeciesCard } from './SpeciesCard.jsx';
import styles from './SpeciesGrid.module.css';

export function SpeciesGrid({ species, loading }) {
  if (loading) {
    return (
      <div className={styles.grid} aria-label="Loading species" aria-busy="true">
        {Array.from({ length: 6 }, (_, index) => <div className={styles.skeleton} key={index} />)}
      </div>
    );
  }

  if (!species.length) return null;
  return <div className={styles.grid}>{species.map((item) => <SpeciesCard species={item} key={item.id} />)}</div>;
}

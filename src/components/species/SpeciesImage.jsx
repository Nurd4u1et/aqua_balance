import { useState } from 'react';
import { getSpeciesImage } from '../../services/speciesImageMap.js';
import styles from './SpeciesImage.module.css';

export function SpeciesImage({ species, large = false }) {
  const source = getSpeciesImage(species.id);
  const [failed, setFailed] = useState(false);
  if (!source || failed) {
    return (
      <div className={`${styles.placeholder} ${large ? styles.large : ''} ${styles[species.category] || ''}`} role="img" aria-label={`${species.name} image unavailable`}>
        <span className={styles.orbit} aria-hidden="true" />
        <span className={styles.label}>SPECIMEN {String(species.id).padStart(3, '0')}</span>
        <span className={styles.name}>{species.name}</span>
        <span className={styles.caption}>Species image not supplied by the catalog API</span>
      </div>
    );
  }
  return <img className={`${styles.image} ${large ? styles.largeImage : ''}`} src={source} alt={species.name} loading="lazy" onError={() => setFailed(true)} />;
}

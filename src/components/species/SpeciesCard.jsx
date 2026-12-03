import { Link } from 'react-router-dom';
import { FavoriteButton } from '../ui/FavoriteButton.jsx';
import { SpeciesImage } from './SpeciesImage.jsx';
import styles from './SpeciesCard.module.css';

function titleCase(value) {
  return value.replaceAll('-', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function SpeciesCard({ species }) {
  return (
    <article className={styles.card}>
      <Link className={styles.link} to={`/species/${species.id}`} aria-label={`View ${species.name}`}>
        <SpeciesImage species={species} />
        <div className={styles.body}>
          <div className={styles.titleLine}>
            <div><h3>{species.name}</h3><p className={styles.latin}>{species.latinName}</p></div>
            <span className={styles.arrow} aria-hidden="true">↗</span>
          </div>
          <p className={styles.description}>{species.description}</p>
          <div className={styles.facts}>
            <span>{species.tempMin}–{species.tempMax}°C</span>
            <span>{species.minTankLiters} L min.</span>
            <span>{titleCase(species.difficulty)}</span>
          </div>
        </div>
      </Link>
      <div className={styles.bottom}>
        <span>{titleCase(species.water)}</span>
        <strong>${species.priceUsd}</strong>
        <FavoriteButton speciesId={species.id} compact />
      </div>
    </article>
  );
}

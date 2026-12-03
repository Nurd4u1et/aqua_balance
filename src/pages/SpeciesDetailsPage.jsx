import { useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { useFetch } from '../hooks/useFetch.js';
import { ErrorState } from '../components/ui/ErrorState.jsx';
import { FavoriteButton } from '../components/ui/FavoriteButton.jsx';
import { Spinner } from '../components/ui/Spinner.jsx';
import { SpeciesImage } from '../components/species/SpeciesImage.jsx';
import { getSpeciesDetails } from '../services/speciesService.js';
import styles from './SpeciesDetailsPage.module.css';

function titleCase(value = '') {
  return value.replaceAll('-', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function SpeciesDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const loadDetails = useCallback(({ signal }) => getSpeciesDetails(id, { signal }), [id]);
  const { data: response, loading, error, retry } = useFetch(loadDetails, [loadDetails]);
  const species = response?.data;

  if (loading) return <div className={styles.loading}><Spinner label="Loading species profile" /></div>;
  if (error) {
    if (error.status === 404) {
      return <section className={styles.error}><p className={styles.eyebrow}>SPECIES NOT FOUND</p><h1>That specimen isn’t in the catalog.</h1><Link to="/species">Return to the species catalog →</Link></section>;
    }
    return <div className={styles.error}><ErrorState error={error} onRetry={retry} /></div>;
  }
  if (!species) return null;

  const details = [
    ['Category', titleCase(species.category)], ['Origin', species.origin], ['Water type', titleCase(species.water)],
    ['Temperature', `${species.tempMin}–${species.tempMax}°C`], ['pH range', `${species.phMin}–${species.phMax}`],
    ['Maximum size', `${species.sizeCm} cm`], ['Temperament', titleCase(species.temperament)],
    ['Diet', titleCase(species.diet)], ['Care level', titleCase(species.difficulty)],
    ['Minimum tank', `${species.minTankLiters} L`], ['Minimum group', species.minGroup],
    ['Lifespan', `${species.lifespanYears} years`], ['Estimated price', `$${species.priceUsd}`],
  ];
  const addPath = `/tanks/new?speciesId=${encodeURIComponent(species.id)}`;
  const addDestination = { pathname: '/tanks/new', search: `?speciesId=${encodeURIComponent(species.id)}` };

  return (
    <article className={styles.page}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb"><Link to="/species">Species catalog</Link><span>/</span><span>{species.name}</span></nav>
      <div className={styles.hero}>
        <SpeciesImage species={species} large />
        <div className={styles.summary}>
          <p className={styles.eyebrow}>SPECIES PROFILE · {titleCase(species.category)}</p>
          <h1>{species.name}</h1>
          <p className={styles.latin}>{species.latinName}</p>
          <p className={styles.description}>{species.description}</p>
          <div className={styles.actions}>
            <FavoriteButton speciesId={species.id} />
            {user ? <Link className={styles.primary} to={addPath}>Add to an aquarium <span aria-hidden="true">→</span></Link> : <Link className={styles.primary} to="/login" state={{ from: addDestination }}>Sign in to add to a tank <span aria-hidden="true">→</span></Link>}
          </div>
          <p className={styles.entryNote}>{user ? 'Choose the aquarium and quantity in the next step.' : 'Your destination will be saved so you can continue after signing in.'}</p>
        </div>
      </div>

      <section className={styles.detailsSection}>
        <div className={styles.sectionTitle}><p className={styles.eyebrow}>CARE REFERENCE</p><h2>What this species needs</h2></div>
        <dl className={styles.details}>{details.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      </section>

      {response.related?.length > 0 && (
        <section className={styles.relatedSection}>
          <div className={styles.sectionTitle}><p className={styles.eyebrow}>CONTINUE EXPLORING</p><h2>Related species</h2></div>
          <div className={styles.related}>{response.related.map((item) => (
            <Link to={`/species/${item.id}`} key={item.id}>
              <span className={styles.relatedCategory}>{titleCase(item.category)}</span>
              <strong>{item.name}</strong>
              <span>{item.sizeCm} cm · ${item.priceUsd}</span>
              <i aria-hidden="true">↗</i>
            </Link>
          ))}</div>
        </section>
      )}
    </article>
  );
}

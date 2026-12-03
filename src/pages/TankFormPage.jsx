import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { TankForm } from '../components/tanks/TankForm.jsx';
import { Spinner } from '../components/ui/Spinner.jsx';
import { useTanks } from '../hooks/useTanks.js';
import styles from './TankFormPage.module.css';

export default function TankFormPage() {
  const { tankId } = useParams();
  const [searchParams] = useSearchParams();
  const { tanks, loading, create, update } = useTanks();
  const navigate = useNavigate();
  const [pending, setPending] = useState(false);
  const [pageError, setPageError] = useState('');
  const tank = tanks.find((item) => item.id === tankId);

  useEffect(() => { setPageError(''); }, [tankId]);

  async function save(values) {
    setPending(true);
    setPageError('');
    try {
      if (tankId) {
        await update(tankId, values);
        navigate(`/tanks/${tankId}`, { state: { saved: true } });
      } else {
        const id = await create(values);
        const speciesId = searchParams.get('speciesId');
        navigate(`/tanks/${id}`, { state: { saved: true, pendingSpeciesId: speciesId } });
      }
    } catch (error) {
      setPageError(error.message);
      throw error;
    } finally { setPending(false); }
  }

  if (tankId && loading) return <div className={styles.loading}><Spinner label="Loading aquarium" /></div>;
  if (tankId && !tank) return <section className={styles.page}><p className={styles.eyebrow}>AQUARIUM NOT FOUND</p><h1>This tank may have been removed.</h1><Link to="/tanks">Return to your tanks →</Link></section>;

  return (
    <section className={styles.page}>
      <Link className={styles.back} to={tankId ? `/tanks/${tankId}` : '/tanks'}>← Back to {tankId ? 'aquarium' : 'your tanks'}</Link>
      <p className={styles.eyebrow}>{tankId ? 'EDIT AQUARIUM' : 'NEW AQUARIUM'}</p>
      <h1>{tankId ? 'Update the habitat.' : 'Set up a habitat.'}</h1>
      <p className={styles.subtitle}>Start with the water conditions and equipment. Species can be added next.</p>
      {pageError && <p className={styles.error} role="alert">{pageError}</p>}
      <TankForm tank={tank} onSubmit={save} pending={pending} />
    </section>
  );
}

import { useEffect, useState } from 'react';
import { validateTank } from '../../utils/validation.js';
import styles from './TankForm.module.css';

const defaults = { name: '', waterType: 'freshwater', volumeLiters: 120, temperature: 25, ph: 7, filterLevel: 3 };

export function TankForm({ tank, onSubmit, pending }) {
  const [values, setValues] = useState(defaults);
  const [error, setError] = useState('');
  const valid = validateTank(values);

  useEffect(() => {
    if (!tank) return;
    setValues({
      name: tank.name,
      waterType: tank.waterType,
      volumeLiters: tank.volumeLiters,
      temperature: tank.temperature,
      ph: tank.ph,
      filterLevel: tank.filterLevel,
    });
  }, [tank]);

  function change(key, value) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    if (!Object.values(valid).every(Boolean)) { setError('Check the aquarium settings and try again.'); return; }
    try {
      await onSubmit({
        name: values.name.trim(),
        waterType: values.waterType,
        volumeLiters: Number(values.volumeLiters),
        temperature: Number(values.temperature),
        ph: Number(values.ph),
        filterLevel: Number(values.filterLevel),
        stock: tank?.stock || [],
      });
    } catch (submitError) { setError(submitError.message); }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.fields}>
        <label className={styles.wide}>Aquarium name<input maxLength="40" value={values.name} onChange={(event) => change('name', event.target.value)} required autoFocus /></label>
        <label>Water type<select value={values.waterType} onChange={(event) => change('waterType', event.target.value)}><option value="freshwater">Freshwater</option><option value="saltwater">Saltwater</option><option value="brackish">Brackish</option></select></label>
        <label>Volume (liters)<input type="number" min="5" max="5000" value={values.volumeLiters} onChange={(event) => change('volumeLiters', event.target.value)} required /></label>
        <label>Temperature (°C)<input type="number" min="4" max="35" step="0.5" value={values.temperature} onChange={(event) => change('temperature', event.target.value)} required /></label>
        <label>pH<input type="number" min="4" max="10" step="0.1" value={values.ph} onChange={(event) => change('ph', event.target.value)} required /></label>
        <label>Filter level<select value={values.filterLevel} onChange={(event) => change('filterLevel', event.target.value)}>{[1, 2, 3, 4, 5].map((level) => <option key={level} value={level}>{level} / 5</option>)}</select></label>
      </div>
      {error && <p className={styles.error} role="alert">{error}</p>}
      <div className={styles.footer}><p>Stock can be added after creating the aquarium.</p><button type="submit" disabled={pending}>{pending ? 'Saving…' : tank ? 'Save changes' : 'Create aquarium'}</button></div>
    </form>
  );
}

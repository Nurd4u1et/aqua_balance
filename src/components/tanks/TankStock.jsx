import { useState } from 'react';
import { SpeciesPicker } from './SpeciesPicker.jsx';
import styles from './TankStock.module.css';

export function TankStock({ stock = [], pending, error, initialSpeciesId, onAdd, onQuantity, onRemove }) {
  const [showPicker, setShowPicker] = useState(false);
  return (
    <div>
      {!stock.length ? <p className={styles.empty}>No species yet. Search the catalog to add the first residents.</p> : (
        <ul className={styles.list}>{stock.map((entry) => <li key={entry.speciesId}>
          <div><strong>{entry.name}</strong><span>Species ID {entry.speciesId}</span></div>
          <div className={styles.quantity}><button type="button" onClick={() => onQuantity(entry, -1)} disabled={pending || entry.quantity <= 1} aria-label={`Decrease ${entry.name} quantity`}>−</button><span>{entry.quantity}</span><button type="button" onClick={() => onQuantity(entry, 1)} disabled={pending} aria-label={`Increase ${entry.name} quantity`}>+</button></div>
          <button className={styles.remove} type="button" onClick={() => onRemove(entry)} disabled={pending}>Remove</button>
        </li>)}</ul>
      )}
      {error && <p className={styles.error} role="alert">{error}</p>}
      <button className={styles.add} type="button" onClick={() => setShowPicker((open) => !open)}>{showPicker ? 'Close species search' : 'Add species'} <span aria-hidden="true">{showPicker ? '−' : '+'}</span></button>
      {showPicker && <SpeciesPicker onChoose={onAdd} disabled={pending} initialSearch={initialSpeciesId || ''} />}
    </div>
  );
}

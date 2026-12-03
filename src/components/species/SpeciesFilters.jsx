import styles from './SpeciesFilters.module.css';

const filters = [
  ['category', 'Category'],
  ['water', 'Water type'],
  ['temperament', 'Temperament'],
  ['diet', 'Diet'],
  ['difficulty', 'Care level'],
  ['origin', 'Origin'],
];
const emptyLabels = {
  category: 'All categories', water: 'All water types', temperament: 'Any temperament',
  diet: 'Any diet', difficulty: 'Any care level', origin: 'Any origin',
};

function labelFor(value) {
  return value.replaceAll('-', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function SpeciesFilters({ facets, values, onChange, onClear, hasFilters }) {
  return (
    <aside className={styles.panel} aria-label="Species filters">
      <div className={styles.heading}>
        <div><p>REFINE</p><h2>Find your fit</h2></div>
        {hasFilters && <button type="button" onClick={onClear}>Reset</button>}
      </div>
      {filters.map(([key, title]) => (
        <label className={styles.field} key={key}>
          <span>{title}</span>
          <select value={values[key] || ''} onChange={(event) => onChange(key, event.target.value)}>
            <option value="">{emptyLabels[key]}</option>
            {(facets?.[key] || []).map((option) => (
              <option key={option.value} value={option.value}>
                {labelFor(option.value)} · {option.count}
              </option>
            ))}
          </select>
        </label>
      ))}
      {facets?.total && <p className={styles.available}>{facets.total} species in the catalog</p>}
    </aside>
  );
}

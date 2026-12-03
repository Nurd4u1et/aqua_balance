import styles from './SpeciesSearch.module.css';

export function SpeciesSearch({ value, onChange }) {
  return (
    <label className={styles.search}>
      <span className={styles.icon} aria-hidden="true">⌕</span>
      <span className="visually-hidden">Search species</span>
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search by species name…"
        autoComplete="off"
      />
      <kbd>↵</kbd>
    </label>
  );
}

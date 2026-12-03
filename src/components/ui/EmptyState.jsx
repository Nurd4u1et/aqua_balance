import styles from './NoticeState.module.css';

export function EmptyState({ onClear }) {
  return (
    <div className={styles.notice}>
      <span className={styles.icon} aria-hidden="true">⌕</span>
      <div><h2>No species found</h2><p>Try a broader search or remove one of the filters.</p>
        <button type="button" onClick={onClear}>Clear search and filters</button>
      </div>
    </div>
  );
}

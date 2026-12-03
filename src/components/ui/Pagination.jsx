import styles from './Pagination.module.css';

export function Pagination({ page, pageSize, total, onPageChange, onPageSizeChange }) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);

  return (
    <div className={styles.row}>
      <p>Showing <strong>{start}–{end}</strong> of <strong>{total}</strong> species</p>
      <div className={styles.controls}>
        <label>Per page
          <select value={pageSize} onChange={(event) => onPageSizeChange(Number(event.target.value))}>
            {[12, 24, 48].map((size) => <option value={size} key={size}>{size}</option>)}
          </select>
        </label>
        <div className={styles.buttons}>
          <button type="button" onClick={() => onPageChange(page - 1)} disabled={page <= 1} aria-label="Previous page">←</button>
          <span>{page} <i>/</i> {totalPages}</span>
          <button type="button" onClick={() => onPageChange(page + 1)} disabled={page >= totalPages} aria-label="Next page">→</button>
        </div>
      </div>
    </div>
  );
}

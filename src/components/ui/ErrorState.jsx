import styles from './NoticeState.module.css';

export function ErrorState({ error, onRetry, waking = false }) {
  const message = error?.message || 'Something went wrong while loading the catalog.';
  return (
    <div className={styles.notice} role="alert">
      <span className={styles.icon} aria-hidden="true">!</span>
      <div><h2>We couldn’t load the species</h2><p>{message}</p>
        {waking && <p className={styles.waking}>The API may be waking up after a period of inactivity. This can take around 30 seconds.</p>}
        <button type="button" onClick={onRetry}>Try again</button>
      </div>
    </div>
  );
}

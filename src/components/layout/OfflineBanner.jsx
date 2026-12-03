import { useOnlineStatus } from '../../hooks/useOnlineStatus.js';
import styles from './OfflineBanner.module.css';

export function OfflineBanner() {
  const online = useOnlineStatus();
  if (online) return null;
  return <div className={styles.banner} role="status">You’re offline. Cached catalog pages and saved tank data may still be available; a new simulation needs a connection.</div>;
}

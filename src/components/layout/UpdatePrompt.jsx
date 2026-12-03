import { useRegisterSW } from 'virtual:pwa-register/react';
import styles from './UpdatePrompt.module.css';

export function UpdatePrompt() {
  const { needRefresh: [needRefresh, setNeedRefresh], offlineReady: [offlineReady, setOfflineReady], updateServiceWorker } = useRegisterSW();
  if (!needRefresh && !offlineReady) return null;

  return (
    <aside className={styles.prompt} role="status">
      <span>{needRefresh ? 'A new version of AquaBalance is ready.' : 'AquaBalance is ready to work offline.'}</span>
      {needRefresh && <button type="button" onClick={() => updateServiceWorker(true)}>Update</button>}
      <button type="button" className={styles.close} onClick={() => { setNeedRefresh(false); setOfflineReady(false); }} aria-label="Dismiss notification">×</button>
    </aside>
  );
}

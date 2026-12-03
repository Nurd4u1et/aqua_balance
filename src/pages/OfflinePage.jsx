import { Link } from 'react-router-dom';
import styles from './MessagePage.module.css';

export default function OfflinePage() {
  return <section className={styles.page}><p className={styles.code}>CONNECTION STATUS</p><h1>You’re offline for now.</h1><p>Reconnect to continue planning. Previously visited pages may still be available in your browser.</p><Link className={styles.link} to="/">Back to home <span aria-hidden="true">→</span></Link></section>;
}

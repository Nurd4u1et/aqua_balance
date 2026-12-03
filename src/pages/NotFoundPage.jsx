import { Link } from 'react-router-dom';
import styles from './MessagePage.module.css';

export default function NotFoundPage() {
  return <section className={styles.page}><p className={styles.code}>404 · OUT OF THE TANK</p><h1>This page drifted away.</h1><p>That address doesn’t lead to a page in AquaBalance.</p><Link className={styles.link} to="/">Return to the observatory <span aria-hidden="true">→</span></Link></section>;
}

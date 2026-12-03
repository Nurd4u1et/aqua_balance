import { Outlet } from 'react-router-dom';
import { Header } from './Header.jsx';
import { OfflineBanner } from './OfflineBanner.jsx';
import { UpdatePrompt } from './UpdatePrompt.jsx';
import styles from './MainLayout.module.css';

export function MainLayout() {
  return (
    <div className={styles.shell}>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <OfflineBanner />
      <Header />
      <main id="main-content" className={styles.main}>
        <Outlet />
      </main>
      <UpdatePrompt />
    </div>
  );
}

import { Link, NavLink } from 'react-router-dom';
import { useTheme } from '../../app/providers.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import styles from './Header.module.css';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export function Header() {
  const { theme, toggleTheme } = useTheme();
  const { user, signOut } = useAuth();
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState('');
  const navigate = useNavigate();
  const linkClass = ({ isActive }) => `${styles.navLink} ${isActive ? styles.active : ''}`;

  async function handleSignOut() {
    setSigningOut(true);
    setSignOutError('');
    try { await signOut(); navigate('/'); }
    catch (error) { setSignOutError(error.message); }
    finally { setSigningOut(false); }
  }

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link to="/" className={styles.brand} aria-label="AquaBalance home">
          <span className={styles.brandMark} aria-hidden="true"><span /></span>
          <span>Aqua<span className={styles.brandAccent}>Balance</span></span>
        </Link>
        <nav className={styles.nav} aria-label="Main navigation">
          <NavLink to="/species" className={linkClass}>Species</NavLink>
          <NavLink to="/about" className={linkClass}>About</NavLink>
          {user && <><NavLink to="/dashboard" className={linkClass}>Dashboard</NavLink><NavLink to="/tanks" className={linkClass}>My tanks</NavLink></>}
        </nav>
        <div className={styles.actions}>
          <button className={styles.themeButton} type="button" onClick={toggleTheme} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}>
            {theme === 'light' ? '◐' : '☼'}
          </button>
          {user ? (
            <>
              {signOutError && <span className={styles.signOutError} role="alert">{signOutError}</span>}
              <Link className={styles.signIn} to="/profile">{user.displayName || 'My account'}</Link>
              <button className={styles.getStarted} type="button" onClick={handleSignOut} disabled={signingOut}>{signingOut ? 'Signing out…' : 'Sign out'}</button>
            </>
          ) : (
            <>
              <Link className={styles.signIn} to="/login">Sign in</Link>
              <Link className={styles.getStarted} to="/signup">Get started <span aria-hidden="true">↗</span></Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

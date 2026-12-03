import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { GoogleSignInButton } from '../components/ui/GoogleSignInButton.jsx';
import { validateEmail } from '../utils/validation.js';
import styles from './AuthPage.module.css';

export default function LoginPage() {
  const { user, signIn, signInWithGoogle, isConfigured } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const destination = location.state?.from;
  const returnTo = destination?.pathname
    ? `${destination.pathname}${destination.search || ''}${destination.hash || ''}`
    : '/dashboard';

  useEffect(() => { if (user) navigate(returnTo, { replace: true }); }, [user, navigate, returnTo]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    if (!validateEmail(email)) { setError('Enter a valid email address.'); return; }
    if (!password) { setError('Enter your password.'); return; }
    setPending(true);
    try { await signIn(email, password); }
    catch (authError) { setError(authError.message); }
    finally { setPending(false); }
  }

  async function handleGoogleSignIn() {
    setError('');
    setPending(true);
    try { await signInWithGoogle(); }
    catch (authError) { setError(authError.message); }
    finally { setPending(false); }
  }

  return (
    <section className={styles.page}>
      <div className={styles.card}>
        <p className={styles.eyebrow}>YOUR AQUARIUM SPACE</p>
        <h1>Welcome back.</h1>
        <p className={styles.subtitle}>Sign in to continue planning your habitats.</p>
        {!isConfigured && <p className={styles.configNotice} role="status">Firebase isn’t configured yet. Copy the Firebase values from your project into <code>.env.local</code>, then restart Vite.</p>}
        <GoogleSignInButton onClick={handleGoogleSignIn} disabled={!isConfigured || pending} pending={pending} />
        <div className={styles.divider}><span>or sign in with email</span></div>
        <form onSubmit={handleSubmit} noValidate>
          <label>Email address<input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
          <label>Password<input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
          {error && <p className={styles.error} role="alert">{error}</p>}
          <button type="submit" disabled={!isConfigured || pending}>{pending ? 'Signing in…' : 'Sign in'}</button>
        </form>
        <p className={styles.switch}>New to AquaBalance? <Link to="/signup" state={location.state}>Create an account</Link></p>
      </div>
    </section>
  );
}

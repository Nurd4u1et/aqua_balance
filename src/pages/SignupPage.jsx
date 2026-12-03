import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { GoogleSignInButton } from '../components/ui/GoogleSignInButton.jsx';
import { validateSignup } from '../utils/validation.js';
import styles from './AuthPage.module.css';

export default function SignupPage() {
  const { user, signUp, signInWithGoogle, isConfigured } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const checks = useMemo(() => validateSignup({ name, email, password, confirmation }), [name, email, password, confirmation]);
  const destination = location.state?.from;
  const returnTo = destination?.pathname ? `${destination.pathname}${destination.search || ''}` : '/dashboard';

  useEffect(() => { if (user) navigate(returnTo, { replace: true }); }, [user, navigate, returnTo]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    if (!Object.values(checks).every(Boolean)) { setError('Review the requirements below before creating your account.'); return; }
    setPending(true);
    try { await signUp(name, email, password); }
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
        <p className={styles.eyebrow}>BEGIN YOUR AQUARIUM PLAN</p>
        <h1>Create your account.</h1>
        <p className={styles.subtitle}>Save favorites and keep your aquarium plans together.</p>
        {!isConfigured && <p className={styles.configNotice} role="status">Firebase isn’t configured yet. Add the Firebase values to <code>.env.local</code>, then restart Vite.</p>}
        <GoogleSignInButton onClick={handleGoogleSignIn} disabled={!isConfigured || pending} pending={pending} />
        <div className={styles.divider}><span>or sign up with email</span></div>
        <form onSubmit={handleSubmit} noValidate>
          <label>Name<input type="text" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} required /></label>
          <label>Email address<input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
          <label>Password<input type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
          <ul className={styles.requirements} aria-label="Password requirements">
            <li data-valid={password.length === 0 ? 'waiting' : checks.password}>At least 8 characters, including a number and a special character</li>
          </ul>
          <label>Confirm password<input type="password" autoComplete="new-password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} required /></label>
          {confirmation && <p className={checks.confirmation ? styles.valid : styles.errorInline}>{checks.confirmation ? 'Passwords match.' : 'Passwords do not match.'}</p>}
          {error && <p className={styles.error} role="alert">{error}</p>}
          <button type="submit" disabled={!isConfigured || pending}>{pending ? 'Creating account…' : 'Create account'}</button>
        </form>
        <p className={styles.switch}>Already have an account? <Link to="/login" state={location.state}>Sign in</Link></p>
      </div>
    </section>
  );
}

import { createContext, useEffect, useMemo, useState } from 'react';
import { isFirebaseConfigured } from '../services/firebaseConfig.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isFirebaseConfigured) return undefined;
    let unsubscribe;
    let active = true;
    Promise.all([import('../services/firebase.js'), import('firebase/auth')])
      .then(([firebase, authSdk]) => {
        if (!active) return;
        unsubscribe = authSdk.onAuthStateChanged(firebase.auth, (nextUser) => {
          setUser(nextUser);
          setLoading(false);
        }, (authError) => {
          setError(authError.message);
          setLoading(false);
        });
      })
      .catch((loadError) => {
        if (active) { setError(loadError.message); setLoading(false); }
      });
    return () => { active = false; unsubscribe?.(); };
  }, []);

  async function runAuth(action) {
    setError('');
    try {
      return await action();
    } catch (authError) {
      const { authMessage } = await import('../services/authService.js');
      const message = authMessage(authError);
      setError(message);
      throw new Error(message, { cause: authError });
    }
  }

  const value = useMemo(() => ({
    user,
    loading,
    error,
    isConfigured: isFirebaseConfigured,
    signUp: (name, email, password) => runAuth(async () => (await import('../services/authService.js')).createAccount(name, email, password)),
    signIn: (email, password) => runAuth(async () => (await import('../services/authService.js')).login(email, password)),
    signInWithGoogle: () => runAuth(async () => (await import('../services/authService.js')).loginWithGoogle()),
    signOut: () => runAuth(async () => (await import('../services/authService.js')).logout()),
  }), [user, loading, error]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

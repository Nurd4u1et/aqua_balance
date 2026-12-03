import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { AuthProvider } from '../context/AuthContext.jsx';
import { FavoritesProvider } from '../context/FavoritesContext.jsx';
import { TanksProvider } from '../context/TanksContext.jsx';

const ThemeContext = createContext(null);

export function AppProviders({ children }) {
  const [theme, setTheme] = useState('light');

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const value = useMemo(() => ({
    theme,
    toggleTheme: () => setTheme((current) => current === 'light' ? 'dark' : 'light'),
  }), [theme]);

  return (
    <ThemeContext.Provider value={value}>
      <AuthProvider>
        <FavoritesProvider>
          <TanksProvider>{children}</TanksProvider>
        </FavoritesProvider>
      </AuthProvider>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used inside AppProviders');
  return context;
}

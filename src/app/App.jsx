import { Suspense } from 'react';
import { RouterProvider } from 'react-router-dom';
import { AppProviders } from './providers.jsx';
import { router } from './router.jsx';
import { Spinner } from '../components/ui/Spinner.jsx';

export function App() {
  return (
    <AppProviders>
      <Suspense fallback={<Spinner label="Opening AquaBalance" fullPage />}>
        <RouterProvider router={router} />
      </Suspense>
    </AppProviders>
  );
}

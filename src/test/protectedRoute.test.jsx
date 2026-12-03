import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AuthContext } from '../context/AuthContext.jsx';
import { ProtectedRoute } from '../components/layout/ProtectedRoute.jsx';

function LoginDestination() {
  const location = useLocation();
  return <p>Return to: {location.state.from.pathname}</p>;
}

describe('ProtectedRoute', () => {
  it('sends a guest to login and keeps the requested destination', () => {
    render(
      <AuthContext.Provider value={{ user: null, loading: false }}>
        <MemoryRouter initialEntries={['/tanks/tank-1']}>
          <Routes>
            <Route path="/tanks/:tankId" element={<ProtectedRoute><p>Private tank</p></ProtectedRoute>} />
            <Route path="/login" element={<LoginDestination />} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>,
    );
    expect(screen.getByText('Return to: /tanks/tank-1')).toBeTruthy();
  });
});

import { act, renderHook, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useSpeciesQuery } from '../hooks/useSpeciesQuery.js';
import { getSpecies } from '../services/speciesService.js';

vi.mock('../services/speciesService.js', () => ({
  getSpecies: vi.fn(),
  getSpeciesFacets: vi.fn(),
}));

function deferred() {
  let resolve;
  const promise = new Promise((done) => { resolve = done; });
  return { promise, resolve };
}

function wrapper({ children }) {
  return <MemoryRouter initialEntries={['/?q=old']}>{children}</MemoryRouter>;
}

afterEach(() => vi.useRealTimers());

describe('useSpeciesQuery', () => {
  it('waits for search debounce and ignores an older response', async () => {
    const oldRequest = deferred();
    const newRequest = deferred();
    getSpecies.mockImplementation(({ q }) => q === 'old' ? oldRequest.promise : newRequest.promise);

    const { result } = renderHook(() => useSpeciesQuery(), { wrapper });
    await waitFor(() => expect(getSpecies).toHaveBeenCalledTimes(1));
    expect(getSpecies.mock.calls[0][0].q).toBe('old');

    act(() => result.current.updateParams({ q: 'new' }, { replace: true }));
    expect(getSpecies).toHaveBeenCalledTimes(1);

    await act(async () => new Promise((resolve) => window.setTimeout(resolve, 450)));
    await waitFor(() => expect(getSpecies).toHaveBeenCalledTimes(2));
    expect(getSpecies.mock.calls[1][0].q).toBe('new');

    await act(async () => {
      oldRequest.resolve({ data: [{ id: 1, name: 'Old result' }], meta: { total: 1 } });
      await oldRequest.promise;
    });
    expect(result.current.data).toEqual([]);

    await act(async () => {
      newRequest.resolve({ data: [{ id: 2, name: 'New result' }], meta: { total: 1 } });
      await newRequest.promise;
    });
    await waitFor(() => expect(result.current.data[0]?.name).toBe('New result'));
  });
});

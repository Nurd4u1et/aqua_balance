import { afterEach, describe, expect, it, vi } from 'vitest';
import { getJson, postJson } from '../services/apiClient.js';

afterEach(() => vi.unstubAllGlobals());

describe('getJson', () => {
  it('retries once after a network failure', async () => {
    const fetchMock = vi.fn()
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValueOnce({ ok: true, json: async () => ({ data: [] }) });
    vi.stubGlobal('fetch', fetchMock);

    await expect(getJson('/api/species')).resolves.toEqual({ data: [] });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('keeps API validation errors and does not retry them', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 422,
      json: async () => ({ error: { code: 'INVALID_QUERY', message: 'Invalid filter' } }),
    });
    vi.stubGlobal('fetch', fetchMock);

    await expect(getJson('/api/species')).rejects.toMatchObject({
      name: 'ApiError', status: 422, code: 'INVALID_QUERY', message: 'Invalid filter',
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('does not automatically retry simulation POST requests', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));
    vi.stubGlobal('fetch', fetchMock);
    await expect(postJson('/api/simulations/run', { tank: {}, stock: [] })).rejects.toMatchObject({ code: 'NETWORK_ERROR' });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

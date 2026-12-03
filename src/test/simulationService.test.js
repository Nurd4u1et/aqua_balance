import { describe, expect, it, vi } from 'vitest';
import { runSimulation } from '../services/simulationService.js';
import { postJson } from '../services/apiClient.js';

vi.mock('../services/apiClient.js', () => ({ postJson: vi.fn() }));

describe('runSimulation', () => {
  it('returns the API result and sends only the documented simulation payload', async () => {
    const result = { score: 100, grade: 'A', breakdown: {}, issues: [], recommendations: [], perSpecies: [], timeline: [] };
    postJson.mockResolvedValue({ data: result });
    const payload = { tank: { volumeLiters: 200, temperature: 26, ph: 7, filterLevel: 3, waterType: 'freshwater' }, stock: [{ speciesId: 78, quantity: 1 }] };
    await expect(runSimulation(payload)).resolves.toEqual(result);
    expect(postJson).toHaveBeenCalledWith('/api/simulations/run', payload);
  });
});

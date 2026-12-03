import { describe, expect, it } from 'vitest';
import { calculateDashboardStats } from '../utils/calculations.js';

describe('dashboard calculations', () => {
  it('counts stock and includes only simulations for the current tank revision', () => {
    const tanks = [
      { id: 'a', waterType: 'freshwater', tankRevision: 2, stock: [{ speciesId: 78, quantity: 2 }], lastSimulation: { score: 90, grade: 'A', tankRevision: 2 } },
      { id: 'b', waterType: 'saltwater', tankRevision: 3, stock: [{ speciesId: 79, quantity: 1 }], lastSimulation: { score: 20, grade: 'F', tankRevision: 2 } },
    ];
    const stats = calculateDashboardStats(tanks, { 78: 12, 79: 4 }, { 78: { category: 'fish' }, 79: { category: 'plant' } });
    expect(stats.totalTanks).toBe(2);
    expect(stats.totalAnimals).toBe(3);
    expect(stats.averageHealth).toBe(90);
    expect(stats.bestTank.id).toBe('a');
    expect(stats.estimatedCost).toBe(28);
    expect(stats.tanksByWater.freshwater).toBe(1);
    expect(stats.tanksByGrade.F).toBeUndefined();
  });
});

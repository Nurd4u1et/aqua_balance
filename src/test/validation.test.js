import { describe, expect, it } from 'vitest';
import { validateSignup, validateStockEntry, validateTank } from '../utils/validation.js';

describe('project form validation', () => {
  it('checks the signup password requirements and confirmation', () => {
    expect(validateSignup({ name: 'Aqua Planner', email: 'planner@example.com', password: 'Reef2026!', confirmation: 'Reef2026!' })).toEqual({
      name: true, email: true, password: true, confirmation: true,
    });
    expect(validateSignup({ name: 'A', email: 'bad', password: 'short', confirmation: 'different' }).password).toBe(false);
  });

  it('accepts tank settings only inside the documented ranges', () => {
    const valid = { name: 'Living room tank', waterType: 'freshwater', volumeLiters: 120, temperature: 25, ph: 7, filterLevel: 3 };
    expect(Object.values(validateTank(valid)).every(Boolean)).toBe(true);
    expect(validateTank({ ...valid, volumeLiters: 4 }).volumeLiters).toBe(false);
  });

  it('rejects duplicate species and invalid quantities', () => {
    const stock = [{ speciesId: 78, name: 'African Butterfly Fish', quantity: 1 }];
    expect(validateStockEntry(78, 2, stock).unique).toBe(false);
    expect(validateStockEntry(79, 0, stock).quantity).toBe(false);
  });
});

import { beforeEach, describe, expect, it } from 'vitest';
import { clearGuestFavorites, getGuestFavorites, saveGuestFavorites } from '../services/guestStorage.js';

beforeEach(() => clearGuestFavorites());

describe('guest favorites storage', () => {
  it('persists unique species ids and clears migrated guest data', () => {
    saveGuestFavorites([78, '79', 78]);
    expect(getGuestFavorites()).toEqual(['78', '79']);
    clearGuestFavorites();
    expect(getGuestFavorites()).toEqual([]);
  });
});

import { getCache, setCache } from './cache.js';
import { getJson } from './apiClient.js';

const FACETS_KEY = 'species:facets';
const DETAILS_TTL = 5 * 60_000;

export function serializeSpeciesQuery(params) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') query.set(key, String(value));
  }
  return query.toString();
}

export async function getSpecies(params, { signal, force = false } = {}) {
  const query = serializeSpeciesQuery(params);
  const cacheKey = `species:${query}`;
  if (!force) {
    const cached = getCache(cacheKey);
    if (cached) return cached;
  }

  const result = await getJson(`/api/species?${query}`, { signal });
  return setCache(cacheKey, result, 60_000);
}

export async function getSpeciesFacets({ signal, force = false } = {}) {
  if (!force) {
    const cached = getCache(FACETS_KEY);
    if (cached) return cached;
  }
  const facets = await getJson('/api/species/facets', { signal });
  return setCache(FACETS_KEY, facets, 5 * 60_000);
}

export async function getSpeciesDetails(id, { signal, force = false } = {}) {
  const cacheKey = `species:detail:${id}`;
  if (!force) {
    const cached = getCache(cacheKey);
    if (cached) return cached;
  }
  const result = await getJson(`/api/species/${encodeURIComponent(id)}`, { signal });
  return setCache(cacheKey, result, DETAILS_TTL);
}

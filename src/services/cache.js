const entries = new Map();

/** Return a cached value while it is still inside its time-to-live. */
export function getCache(key) {
  const entry = entries.get(key);
  if (!entry) return undefined;
  if (entry.expiresAt <= Date.now()) {
    entries.delete(key);
    return undefined;
  }
  return entry.value;
}

export function setCache(key, value, ttlMs = 60_000) {
  entries.set(key, { value, expiresAt: Date.now() + ttlMs });
  return value;
}

export function clearCache(key) {
  if (key) entries.delete(key);
  else entries.clear();
}

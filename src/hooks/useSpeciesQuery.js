import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getCache } from '../services/cache.js';
import { getSpecies } from '../services/speciesService.js';
import { useDebounce } from './useDebounce.js';

const FILTER_KEYS = ['category', 'water', 'temperament', 'diet', 'difficulty', 'origin'];
const SORT_FIELDS = ['name', 'price', 'size', 'popularity', 'difficulty', 'minLiters', 'tempMin'];
const PAGE_SIZES = [12, 24, 48];

function numberFrom(value, fallback) {
  const parsed = Number.parseInt(value || '', 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function getRequestParams(searchParams, debouncedSearch) {
  const sortParam = searchParams.get('sort');
  const orderParam = searchParams.get('order');
  const requestedPageSize = numberFrom(searchParams.get('pageSize'), 12);
  return {
    q: debouncedSearch.trim(),
    ...Object.fromEntries(FILTER_KEYS.map((key) => [key, searchParams.get(key) || ''])),
    sort: SORT_FIELDS.includes(sortParam) ? sortParam : 'name',
    order: orderParam === 'desc' ? 'desc' : 'asc',
    page: numberFrom(searchParams.get('page'), 1),
    pageSize: PAGE_SIZES.includes(requestedPageSize) ? requestedPageSize : 12,
  };
}

export function useSpeciesQuery() {
  const [searchParams, setSearchParams] = useSearchParams();
  const searchText = searchParams.get('q') || '';
  const debouncedSearch = useDebounce(searchText, 400);
  const params = useMemo(
    () => getRequestParams(searchParams, debouncedSearch),
    [searchParams, debouncedSearch],
  );
  const queryKey = useMemo(() => new URLSearchParams(
    Object.entries(params).filter(([, value]) => value !== ''),
  ).toString(), [params]);
  const requestParams = useMemo(
    () => Object.fromEntries(new URLSearchParams(queryKey)),
    [queryKey],
  );

  const [result, setResult] = useState({ data: [], meta: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [waking, setWaking] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const forceNextKey = useRef('');
  const requestId = useRef(0);
  const activeKey = useRef('');

  useEffect(() => {
    const id = ++requestId.current;
    const cacheKey = `species:${queryKey}`;
    const force = forceNextKey.current === queryKey;
    const cached = force ? undefined : getCache(cacheKey);
    if (cached) {
      setResult(cached);
      setLoading(false);
      setError(null);
      setWaking(false);
      return undefined;
    }
    if (activeKey.current === queryKey) return undefined;

    const controller = new AbortController();
    activeKey.current = queryKey;
    setLoading(true);
    setError(null);
    setWaking(false);
    const wakeTimer = window.setTimeout(() => setWaking(true), 4000);

    getSpecies(requestParams, { signal: controller.signal, force })
      .then((response) => {
        if (id !== requestId.current) return;
        setResult(response);
        forceNextKey.current = '';
        setLoading(false);
      })
      .catch((requestError) => {
        if (requestError.name === 'AbortError' || id !== requestId.current) return;
        setError(requestError);
        setLoading(false);
      })
      .finally(() => {
        window.clearTimeout(wakeTimer);
        if (id === requestId.current) setWaking(false);
      });

    return () => {
      window.clearTimeout(wakeTimer);
      controller.abort();
      if (activeKey.current === queryKey) activeKey.current = '';
    };
  }, [queryKey, requestParams, retryKey]);

  function updateParams(changes, { resetPage = true, replace = false } = {}) {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      for (const [key, value] of Object.entries(changes)) {
        if (value === '' || value === null || value === undefined) next.delete(key);
        else next.set(key, String(value));
      }
      if (resetPage) next.delete('page');
      return next;
    }, { replace });
  }

  function retry() {
    forceNextKey.current = queryKey;
    setRetryKey((value) => value + 1);
  }

  return {
    data: result.data,
    meta: result.meta,
    loading,
    error,
    waking,
    retry,
    searchParams,
    params,
    updateParams,
  };
}

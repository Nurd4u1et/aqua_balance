import { useCallback, useEffect, useRef, useState } from 'react';

/** Run a request function with cancellation, stale-response protection, and manual retry. */
export function useFetch(fetcher, dependencies = []) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const [retryKey, setRetryKey] = useState(0);
  const requestId = useRef(0);

  useEffect(() => {
    const controller = new AbortController();
    const id = ++requestId.current;
    setState((current) => ({ ...current, loading: true, error: null }));

    fetcher({ signal: controller.signal })
      .then((data) => {
        if (id === requestId.current) setState({ data, error: null, loading: false });
      })
      .catch((error) => {
        if (error.name !== 'AbortError' && id === requestId.current) {
          setState((current) => ({ ...current, error, loading: false }));
        }
      });

    return () => controller.abort();
  // fetcher and dependencies describe the request inputs at the call site.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...dependencies, retryKey]);

  const retry = useCallback(() => setRetryKey((value) => value + 1), []);
  return { ...state, retry };
}

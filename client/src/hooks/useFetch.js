import { useCallback, useEffect, useState } from 'react';

/**
 * Runs `load(signal)` when `key` changes. Cancelling the previous request stops
 * a slow, outdated response from replacing a newer one.
 */
export function useFetch(load, key = '') {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState((previous) => ({ ...previous, error: null, loading: true }));
    load(controller.signal)
      .then((data) => !controller.signal.aborted && setState({ data, error: null, loading: false }))
      .catch((error) => !controller.signal.aborted && setState({ data: null, error, loading: false }));
    return () => controller.abort();
    // `load` is recreated on every render; `key` describes what it depends on.
  }, [key, attempt]);

  const reload = useCallback(() => setAttempt((count) => count + 1), []);
  return { ...state, reload };
}

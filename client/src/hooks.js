import { useEffect, useState } from 'react';
import { api } from './api';

export function useApi(path) {
  const [version, setVersion] = useState(0);
  const [state, setState] = useState({ data: null, loading: true, error: null });
  useEffect(() => {
    if (!path) {
      setState({ data: null, loading: false, error: null });
      return;
    }
    const controller = new AbortController();
    let alive = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    api(path, { signal: controller.signal })
      .then((data) => {
        if (alive) setState({ data, loading: false, error: null });
      })
      .catch((error) => {
        if (alive && error.name !== 'AbortError')
          setState((s) => ({ ...s, loading: false, error }));
      });
    return () => {
      alive = false;
      controller.abort();
    };
  }, [path, version]);
  return { ...state, reload: () => setVersion((v) => v + 1) };
}
export function useDebounced(value, delay = 250) {
  const [result, setResult] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setResult(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return result;
}

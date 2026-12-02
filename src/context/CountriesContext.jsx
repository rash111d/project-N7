import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { loadCountries } from '../api/data.js';
import { buildGraph } from '../lib/borders.js';

const CountriesContext = createContext(null);

export function CountriesProvider({ children }) {
  const [state, setState] = useState({ status: 'loading', countries: [], error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, status: 'loading', error: null }));
    loadCountries()
      .then((countries) => {
        if (!cancelled) setState({ status: 'ready', countries, error: null });
      })
      .catch((err) => {
        if (!cancelled) setState({ status: 'error', countries: [], error: err.message });
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const retry = useCallback(() => setAttempt((a) => a + 1), []);

  const value = useMemo(() => {
    const byCode = new Map(state.countries.map((c) => [c.cca3, c]));
    return { ...state, byCode, graph: buildGraph(state.countries), retry };
  }, [state, retry]);

  return <CountriesContext.Provider value={value}>{children}</CountriesContext.Provider>;
}

export function useCountries() {
  return useContext(CountriesContext);
}

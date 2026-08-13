/**
 * useAsyncData.js — Reusable async data-fetching hook
 * ====================================================
 * Wraps any async call with loading/error/data state,
 * auto-fetch on mount, and graceful fallback support.
 *
 * Usage:
 *   const { data, loading, error, refetch } = useAsyncData(
 *     () => api.getAppointments(),
 *     { fallback: [], deps: [userId] }
 *   );
 */
import { useState, useEffect, useCallback, useRef } from 'react';

export const useAsyncData = (asyncFn, options = {}) => {
  const {
    fallback = null,       // Fallback value when API returns null/error
    deps = [],             // Dependency array for re-fetching
    immediate = true,      // Whether to fetch on mount
    cacheKey = null,        // Optional localStorage cache key
  } = options;

  const [data, setData] = useState(fallback);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState(null);
  const mountedRef = useRef(true);
  const fnRef = useRef(asyncFn);
  fnRef.current = asyncFn;

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await fnRef.current();

      if (!mountedRef.current) return;

      if (result !== null && result !== undefined) {
        setData(result);
        // Cache to localStorage if key provided
        if (cacheKey) {
          try {
            localStorage.setItem(cacheKey, JSON.stringify(result));
          } catch { /* storage full */ }
        }
      } else {
        // API returned null (offline mode) — try localStorage cache
        if (cacheKey) {
          try {
            const cached = localStorage.getItem(cacheKey);
            if (cached) {
              setData(JSON.parse(cached));
            } else {
              setData(fallback);
            }
          } catch {
            setData(fallback);
          }
        } else {
          setData(fallback);
        }
      }
    } catch (err) {
      if (!mountedRef.current) return;
      setError(err);

      // On error, try localStorage cache
      if (cacheKey) {
        try {
          const cached = localStorage.getItem(cacheKey);
          if (cached) {
            setData(JSON.parse(cached));
          } else {
            setData(fallback);
          }
        } catch {
          setData(fallback);
        }
      } else {
        setData(fallback);
      }
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, [cacheKey, fallback]);

  useEffect(() => {
    mountedRef.current = true;
    if (immediate) {
      refetch();
    }
    return () => {
      mountedRef.current = false;
    };
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps

  return { data, loading, error, refetch, setData };
};

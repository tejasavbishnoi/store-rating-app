import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '../api/client';
import { useDebounce } from './useDebounce';

/**
 * State + fetching for a server-side filtered, sorted, paginated list.
 * `fetcher` must be a stable function (e.g. adminApi.listUsers) that takes
 * query params and resolves to `{ data, meta }`.
 */
export function useListQuery(fetcher, { initialFilters = {}, initialSort = { sortBy: 'name', order: 'asc' }, limit = 10 } = {}) {
  const [filters, setFilters] = useState(initialFilters);
  const [sort, setSort] = useState(initialSort);
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState({ rows: [], meta: null, loading: true, error: null });

  const debouncedFilters = useDebounce(filters);

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: null }));
    fetcher({ ...debouncedFilters, ...sort, page, limit })
      .then((res) => !cancelled && setState({ rows: res.data, meta: res.meta, loading: false, error: null }))
      .catch((err) => !cancelled && setState((s) => ({ ...s, loading: false, error: getErrorMessage(err) })));
    return () => {
      cancelled = true;
    };
  }, [fetcher, debouncedFilters, sort, page, limit, reloadKey]);

  const updateFilter = useCallback((key, value) => {
    setFilters((f) => ({ ...f, [key]: value }));
    setPage(1);
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(initialFilters);
    setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Click a header: first ascending, click again to flip. */
  const toggleSort = useCallback((field) => {
    setSort((prev) =>
      prev.sortBy === field ? { sortBy: field, order: prev.order === 'asc' ? 'desc' : 'asc' } : { sortBy: field, order: 'asc' },
    );
  }, []);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  /** Optimistically patch one row (e.g. after rating a store). */
  const patchRow = useCallback((id, patch) => {
    setState((s) => ({ ...s, rows: s.rows.map((row) => (row.id === id ? { ...row, ...patch } : row)) }));
  }, []);

  const hasFilters = Object.values(filters).some((v) => v !== '' && v !== undefined);

  return { ...state, filters, updateFilter, resetFilters, hasFilters, sort, setSort, toggleSort, page, setPage, reload, patchRow };
}

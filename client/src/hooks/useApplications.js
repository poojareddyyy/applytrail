import { useCallback, useEffect, useRef, useState } from 'react';
import * as api from '../api/applications';

function useDebounced(value, delay = 250) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

/** Owns the board's data: the filtered list, the funnel stats, and every mutation. */
export function useApplications() {
  const [filters, setFilters] = useState({ q: '', jobType: '', sort: 'newest' });
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const latest = useRef(0); // ignore responses from out-of-date requests

  const q = useDebounced(filters.q);

  const loadList = useCallback(async () => {
    const id = ++latest.current;
    try {
      const data = await api.listApplications({ q, jobType: filters.jobType, sort: filters.sort });
      if (id === latest.current) { setApplications(data.applications); setError(''); }
    } catch (e) {
      if (id === latest.current) setError(e.message);
    } finally {
      if (id === latest.current) setLoading(false);
    }
  }, [q, filters.jobType, filters.sort]);

  const loadStats = useCallback(async () => {
    try { setStats((await api.getStats()).stats); } catch (e) { setError(e.message); }
  }, []);

  useEffect(() => { loadList(); }, [loadList]);
  useEffect(() => { loadStats(); }, [loadStats]);

  const refresh = () => Promise.all([loadList(), loadStats()]);
  const mutate = (fn) => async (...args) => { const result = await fn(...args); await refresh(); return result; };

  return {
    applications, stats, loading, error, filters, setFilters,
    create: mutate(api.createApplication),
    update: mutate(api.updateApplication),
    move: mutate(api.moveApplication),
    remove: mutate(api.deleteApplication),
    dismissError: () => setError(''),
  };
}

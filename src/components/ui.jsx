import { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { Loader2 } from 'lucide-react';
import api from '../services/api';

export function useFetch(url, params) {
  const [state, setState] = useState({ data: null, loading: true, error: '' });
  const [tick, setTick] = useState(0);
  const key = JSON.stringify(params || {});
  useEffect(() => {
    let active = true;
    setState((s) => ({ ...s, loading: true, error: '' }));
    api.get(url, { params: JSON.parse(key) })
      .then((r) => active && setState({ data: r.data, loading: false, error: '' }))
      .catch((e) => active && setState({ data: null, loading: false, error: e.message }));
    return () => { active = false; };
  }, [url, key, tick]);
  return { ...state, reload: useCallback(() => setTick((t) => t + 1), []) };
}

export async function act(promise, message, after) {
  try {
    const r = await promise;
    toast.success(r?.data?.message || message);
    after?.();
  } catch (e) {
    toast.error(e.message);
  }
}

export const Status = ({ loading, error, empty, onRetry }) => {
  if (loading) return <div className="grid place-items-center py-12" role="status"><Loader2 className="animate-spin" /></div>;
  if (error) return <div role="alert" className="card p-6 text-center text-sm">{error} <button className="btn-outline ml-2" onClick={onRetry}>Retry</button></div>;
  return empty ? <p className="card p-6 text-center text-sm">No records found.</p> : null;
};

export const Table = ({ head, children }) => (
  <div className="card overflow-x-auto">
    <table className="w-full min-w-[640px] text-left text-sm">
      <thead className="bg-sand/30 text-xs uppercase"><tr>{head.map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
      <tbody className="divide-y divide-sand/60 [&_td]:px-4 [&_td]:py-2.5">{children}</tbody>
    </table>
  </div>
);

export const Pager = ({ data, setPage }) =>
  data?.pages > 1 && (
    <div className="mt-4 flex items-center justify-center gap-3 text-sm">
      <button className="btn-outline" disabled={data.page <= 1} onClick={() => setPage(data.page - 1)}>Previous</button>
      Page {data.page} of {data.pages}
      <button className="btn-outline" disabled={data.page >= data.pages} onClick={() => setPage(data.page + 1)}>Next</button>
    </div>
  );

export const day = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
export const inr = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

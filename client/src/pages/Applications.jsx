import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { EmptyState, ErrorState, Spinner } from '../components/Feedback.jsx';
import PageHeader from '../components/PageHeader.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { applicationService } from '../services/applicationService.js';
import { STATUSES } from '../utils/constants.js';
import { formatDate } from '../utils/format.js';

export default function Applications() {
  // Filters live in the URL, so they survive a refresh and can be bookmarked.
  const [params, setParams] = useSearchParams();
  const urlSearch = params.get('search') ?? '';
  const status = params.get('status') ?? '';
  const sort = params.get('sort') ?? 'newest';
  const page = Number(params.get('page')) || 1;
  const [search, setSearch] = useState(urlSearch);

  const update = (changes) => {
    const next = new URLSearchParams(params);
    // Any filter change returns to page 1 unless a page is given.
    for (const [key, value] of Object.entries({ page: '', ...changes })) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setParams(next, { replace: true });
  };

  // Keep the box in step when the URL changes elsewhere (for example the sidebar link).
  useEffect(() => setSearch(urlSearch), [urlSearch]);

  // Debounce typing so there is not one request per keystroke.
  useEffect(() => {
    if (search === urlSearch) return undefined;
    const timer = setTimeout(() => update({ search }), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const { data, error, loading, reload } = useFetch(
    (signal) => applicationService.list({ search: urlSearch, status, sort, page }, signal),
    params.toString(),
  );
  const filtered = Boolean(urlSearch || status);

  const clear = () => {
    setSearch('');
    setParams({}, { replace: true });
  };

  return (
    <>
      <PageHeader title="Applications" subtitle={data && `${data.total} ${data.total === 1 ? 'result' : 'results'}`}>
        <Link to="/applications/new" className="btn btn-primary">Add application</Link>
      </PageHeader>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <input type="search" aria-label="Search" placeholder="Search company or role" className="input mt-0 flex-1" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select aria-label="Filter by status" className="input mt-0 sm:w-52" value={status} onChange={(e) => update({ status: e.target.value })}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select aria-label="Sort by date" className="input mt-0 sm:w-44" value={sort} onChange={(e) => update({ sort: e.target.value })}>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </div>

      {loading && <Spinner />}
      {error && <ErrorState message={error.message} onRetry={reload} />}
      {!loading && data && data.items.length === 0 && (
        <EmptyState
          title={filtered ? 'No matches' : 'No applications here'}
          message={filtered ? 'Try a different search or filter.' : 'Add an application to start tracking.'}
        >
          {filtered && <button className="btn" onClick={clear}>Clear filters</button>}
        </EmptyState>
      )}
      {!loading && data && data.items.length > 0 && (
        <ul className="space-y-3">
          {data.items.map((item) => (
            <li key={item._id}>
              <Link to={`/applications/${item._id}`} className="card flex flex-wrap items-center justify-between gap-3 p-4 hover:border-indigo-400">
                <span className="min-w-0 flex-1 basis-48">
                  <span className="block truncate font-semibold">{item.role}</span>
                  <span className="block truncate text-sm text-slate-500">{item.company} · {item.location} · {item.jobType}</span>
                </span>
                <span className="text-sm text-slate-500">{formatDate(item.applicationDate)}</span>
                <StatusBadge status={item.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
      {!loading && data && (data.pages > 1 || page > 1) && (
        <div className="mt-6 flex items-center justify-center gap-4 text-sm">
          <button className="btn" disabled={page <= 1} onClick={() => update({ page: String(Math.min(page - 1, data.pages)) })}>Previous</button>
          <span>Page {page} of {data.pages}</span>
          <button className="btn" disabled={page >= data.pages} onClick={() => update({ page: String(page + 1) })}>Next</button>
        </div>
      )}
    </>
  );
}

import { Suspense, lazy } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState, ErrorState, Spinner } from '../components/Feedback.jsx';
import PageHeader from '../components/PageHeader.jsx';
import StatCard from '../components/StatCard.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { applicationService } from '../services/applicationService.js';
import { STATUSES, STATUS_STYLES } from '../utils/constants.js';
import { formatDate } from '../utils/format.js';

// The chart library is large, so it is downloaded only when the dashboard needs it.
const StatusChart = lazy(() => import('../components/StatusChart.jsx'));

export default function Dashboard() {
  const { data, error, loading, reload } = useFetch(applicationService.stats);

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Your job search at a glance">
        <Link to="/applications/new" className="btn btn-primary">Add application</Link>
      </PageHeader>

      {loading && <Spinner />}
      {error && <ErrorState message={error.message} onRetry={reload} />}
      {!loading && data && (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
            <StatCard label="Total" value={data.total} color="#4f46e5" to="/applications" />
            {STATUSES.map((status) => (
              <StatCard
                key={status}
                label={status}
                value={data.byStatus[status]}
                color={STATUS_STYLES[status].color}
                to={`/applications?status=${encodeURIComponent(status)}`}
              />
            ))}
          </div>

          {data.total === 0 ? (
            <div className="mt-6">
              <EmptyState title="No applications yet" message="Add your first application to see charts and activity here.">
                <Link to="/applications/new" className="btn btn-primary">Add application</Link>
              </EmptyState>
            </div>
          ) : (
            <div className="mt-6 grid gap-6 lg:grid-cols-5">
              <section className="card lg:col-span-2">
                <h2 className="mb-2 font-semibold">Status distribution</h2>
                <Suspense fallback={<Spinner />}>
                  <StatusChart byStatus={data.byStatus} total={data.total} />
                </Suspense>
              </section>
              <section className="card min-w-0 lg:col-span-3">
                <h2 className="mb-2 font-semibold">Recent applications</h2>
                <ul className="divide-y divide-slate-100">
                  {data.recent.map((item) => (
                    <li key={item._id}>
                      <Link to={`/applications/${item._id}`} className="flex items-center justify-between gap-3 py-3 hover:text-indigo-700">
                        <span className="min-w-0">
                          <span className="block truncate font-medium">{item.role}</span>
                          <span className="block truncate text-sm text-slate-500">{item.company} · {formatDate(item.applicationDate)}</span>
                        </span>
                        <StatusBadge status={item.status} />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          )}
        </>
      )}
    </>
  );
}

import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { ErrorState, Spinner } from '../components/Feedback.jsx';
import PageHeader from '../components/PageHeader.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { applicationService } from '../services/applicationService.js';
import { formatDate } from '../utils/format.js';

export default function ApplicationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { data, error, loading, reload } = useFetch((signal) => applicationService.get(id, signal), id);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function remove() {
    setDeleting(true);
    try {
      await applicationService.remove(id);
      toast('Application deleted');
      navigate('/applications', { replace: true });
    } catch (failure) {
      toast(failure.message, 'error');
      setDeleting(false);
      setConfirming(false);
    }
  }

  if (loading) return <Spinner />;
  if (error) return <ErrorState message={error.message} onRetry={reload} />;

  const facts = [
    ['Location', data.location],
    ['Job type', data.jobType],
    ['Applied on', formatDate(data.applicationDate)],
    ['Interview date', data.interviewDate ? formatDate(data.interviewDate) : 'Not set'],
  ];

  return (
    <>
      <Link to="/applications" className="text-sm text-indigo-600">← All applications</Link>
      <PageHeader title={data.role} subtitle={data.company}>
        <Link to={`/applications/${id}/edit`} className="btn">Edit</Link>
        <button className="btn btn-danger" onClick={() => setConfirming(true)}>Delete</button>
      </PageHeader>

      <div className="card">
        <StatusBadge status={data.status} />
        <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {facts.map(([term, value]) => (
            <div key={term} className="min-w-0">
              <dt className="text-xs text-slate-500">{term}</dt>
              <dd className="font-medium break-words">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      {[['Job description', data.description], ['Notes', data.notes]].map(([heading, text]) => (
        <section key={heading} className="card mt-4">
          <h2 className="mb-2 font-semibold">{heading}</h2>
          <p className="text-sm break-words whitespace-pre-wrap text-slate-600">{text || 'Nothing added yet.'}</p>
        </section>
      ))}

      {confirming && (
        <ConfirmDialog
          title="Delete application?"
          message={`${data.role} at ${data.company} will be permanently removed.`}
          confirmLabel="Delete"
          busy={deleting}
          onConfirm={remove}
          onCancel={() => setConfirming(false)}
        />
      )}
    </>
  );
}

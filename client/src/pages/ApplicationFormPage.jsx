import { useNavigate, useParams } from 'react-router-dom';
import ApplicationForm from '../components/ApplicationForm.jsx';
import { ErrorState, Spinner } from '../components/Feedback.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { applicationService } from '../services/applicationService.js';
import { today, toInputDate } from '../utils/format.js';

const emptyValues = () => ({
  company: '', role: '', location: '', applicationDate: today(), jobType: 'Full-time',
  status: 'Applied', interviewDate: '', description: '', notes: '',
});

const toFormValues = (application) => {
  const values = emptyValues();
  for (const key of Object.keys(values)) values[key] = application[key] ?? '';
  values.applicationDate = toInputDate(application.applicationDate);
  values.interviewDate = toInputDate(application.interviewDate);
  return values;
};

/** Handles both /applications/new and /applications/:id/edit. */
export default function ApplicationFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { data, error, loading, reload } = useFetch(
    (signal) => (id ? applicationService.get(id, signal) : Promise.resolve(null)),
    id ?? 'new',
  );

  async function save(values) {
    const saved = id ? await applicationService.update(id, values) : await applicationService.create(values);
    toast(id ? 'Application updated' : 'Application added');
    navigate(`/applications/${saved._id}`, { replace: true });
  }

  // The second check avoids showing stale data for one frame when the route changes.
  if (loading || (id && data && data._id !== id)) return <Spinner />;
  if (error) return <ErrorState message={error.message} onRetry={reload} />;

  return (
    <>
      <PageHeader title={id ? 'Edit application' : 'Add application'} />
      <ApplicationForm
        key={id ?? 'new'}
        initial={data ? toFormValues(data) : emptyValues()}
        submitLabel={id ? 'Save changes' : 'Add application'}
        onSubmit={save}
        onCancel={() => navigate(id ? `/applications/${id}` : '/applications')}
      />
    </>
  );
}

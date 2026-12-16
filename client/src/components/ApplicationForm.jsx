import { useState } from 'react';
import { JOB_TYPES, STATUSES } from '../utils/constants.js';
import { today } from '../utils/format.js';

export default function ApplicationForm({ initial, submitLabel, onSubmit, onCancel }) {
  const [values, setValues] = useState(initial);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await onSubmit(values); // the page navigates away on success
    } catch (failure) {
      setError(failure);
      setSaving(false);
    }
  }

  const bind = (name) => ({
    name,
    className: 'input',
    value: values[name],
    onChange: (e) => setValues((current) => ({ ...current, [name]: e.target.value })),
  });

  const field = (name, label, control, wide = false) => (
    <label className={`label ${wide ? 'sm:col-span-2' : ''}`}>
      {label}
      {control}
      {error?.fields?.[name] && <span className="text-xs text-red-600">{error.fields[name]}</span>}
    </label>
  );
  const options = (list) => list.map((item) => <option key={item}>{item}</option>);

  return (
    <form onSubmit={submit} className="card grid gap-4 sm:grid-cols-2">
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 sm:col-span-2">{error.message}</p>}
      {field('company', 'Company name', <input {...bind('company')} required maxLength={100} />)}
      {field('role', 'Job role', <input {...bind('role')} required maxLength={100} />)}
      {field('location', 'Job location', <input {...bind('location')} required maxLength={100} />)}
      {field('applicationDate', 'Application date', <input type="date" {...bind('applicationDate')} required max={today()} />)}
      {field('jobType', 'Job type', <select {...bind('jobType')}>{options(JOB_TYPES)}</select>)}
      {field('status', 'Status', <select {...bind('status')}>{options(STATUSES)}</select>)}
      {(values.status === 'Interview Scheduled' || values.interviewDate) &&
        field('interviewDate', 'Interview date (optional)', <input type="date" {...bind('interviewDate')} min={values.applicationDate} />)}
      {field('description', 'Job description', <textarea {...bind('description')} rows={5} maxLength={5000} />, true)}
      {field('notes', 'Notes', <textarea {...bind('notes')} rows={3} maxLength={2000} />, true)}
      <div className="flex gap-2 sm:col-span-2">
        <button className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : submitLabel}</button>
        <button type="button" className="btn" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

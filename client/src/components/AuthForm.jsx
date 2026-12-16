import { useState } from 'react';

/** Shared card for the login and register pages. */
export default function AuthForm({ title, fields, submitLabel, onSubmit, footer }) {
  const [values, setValues] = useState(() => Object.fromEntries(fields.map((f) => [f.name, ''])));
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await onSubmit(values); // on success the route guard redirects
    } catch (failure) {
      setError(failure);
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <form onSubmit={submit} className="card w-full max-w-sm space-y-4 p-8">
        <div>
          <p className="text-sm font-bold text-indigo-600">CareerTrack</p>
          <h1 className="text-2xl font-bold">{title}</h1>
        </div>
        {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error.message}</p>}
        {fields.map(({ name, label, ...input }) => (
          <label key={name} className="label">
            {label}
            <input
              {...input}
              required
              className="input"
              value={values[name]}
              onChange={(e) => setValues({ ...values, [name]: e.target.value })}
            />
            {error?.fields?.[name] && <span className="text-xs text-red-600">{error.fields[name]}</span>}
          </label>
        ))}
        <button className="btn btn-primary w-full" disabled={busy}>{busy ? 'Please wait…' : submitLabel}</button>
        <p className="text-center text-sm text-slate-500">{footer}</p>
      </form>
    </main>
  );
}

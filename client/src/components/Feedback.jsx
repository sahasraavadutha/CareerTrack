export function Spinner({ label = 'Loading…' }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 py-16 text-sm text-slate-500">
      <span className="h-6 w-6 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-600" />
      {label}
    </div>
  );
}

export function EmptyState({ title, message, children }) {
  return (
    <div className="card py-12 text-center">
      <h2 className="font-semibold">{title}</h2>
      <p className="mt-1 mb-4 text-sm text-slate-500">{message}</p>
      {children}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div role="alert" className="card border-red-200 py-10 text-center">
      <p className="mb-4 text-sm text-red-700">{message}</p>
      {onRetry && <button className="btn" onClick={onRetry}>Try again</button>}
    </div>
  );
}

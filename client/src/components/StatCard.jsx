import { Link } from 'react-router-dom';

export default function StatCard({ label, value, color, to }) {
  return (
    <Link to={to} className="card border-t-4 transition hover:shadow-md" style={{ borderTopColor: color }}>
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-3xl font-bold">{value}</p>
    </Link>
  );
}

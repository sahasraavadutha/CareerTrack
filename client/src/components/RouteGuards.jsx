import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { ErrorState, Spinner } from './Feedback.jsx';

export function RequireAuth() {
  const { user, checking, error } = useAuth();
  const location = useLocation();

  if (checking) return <Spinner label="Restoring your session…" />;
  if (!user && error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;
  // Remember where the visitor was heading so login can send them back.
  return user ? <Outlet /> : <Navigate to="/login" replace state={{ from: location.pathname }} />;
}

export function GuestOnly() {
  const { user, checking } = useAuth();
  const location = useLocation();

  if (checking) return <Spinner />;
  return user ? <Navigate to={location.state?.from ?? '/'} replace /> : <Outlet />;
}

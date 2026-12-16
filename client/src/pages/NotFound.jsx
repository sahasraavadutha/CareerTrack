import { Link } from 'react-router-dom';
import { EmptyState } from '../components/Feedback.jsx';

export default function NotFound() {
  return (
    <EmptyState title="Page not found" message="The page you asked for does not exist.">
      <Link to="/" className="btn">Go to dashboard</Link>
    </EmptyState>
  );
}

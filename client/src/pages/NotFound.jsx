import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NotFound() {
  const { homePath } = useAuth();
  return (
    <div className="not-found">
      <p className="not-found__code">404</p>
      <h1>Page not found</h1>
      <p className="muted">The page you're looking for doesn't exist or you don't have access to it.</p>
      <Link to={homePath} className="btn btn--primary">
        Go home
      </Link>
    </div>
  );
}

import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Spinner } from './Feedback';

/** Only logged-in users (optionally restricted to some roles). */
export function ProtectedRoute({ roles }) {
  const { user, initializing, homePath } = useAuth();
  const location = useLocation();

  if (initializing) return <Spinner full />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (roles && !roles.includes(user.role)) return <Navigate to={homePath} replace />;
  return <Outlet />;
}

/** Login / signup — bounce already-authenticated users to their home. */
export function GuestRoute() {
  const { user, initializing, homePath } = useAuth();
  if (initializing) return <Spinner full />;
  return user ? <Navigate to={homePath} replace /> : <Outlet />;
}

/** "/" → the right home page for the current role. */
export function HomeRedirect() {
  const { user, initializing, homePath } = useAuth();
  if (initializing) return <Spinner full />;
  return <Navigate to={user ? homePath : '/login'} replace />;
}

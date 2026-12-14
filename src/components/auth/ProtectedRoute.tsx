import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { FullScreenLoader } from '@/components/common/PageSkeleton';
import { ROUTES } from '@/lib/constants';

/** Renders child routes only for authenticated users; otherwise redirects to /login. */
export function ProtectedRoute({ children }: { children?: React.ReactNode }) {
  const session = useAuthStore((s) => s.session);
  const initialized = useAuthStore((s) => s.initialized);
  const location = useLocation();

  if (!initialized) return <FullScreenLoader />;
  if (!session) return <Navigate to={ROUTES.login} replace state={{ from: location.pathname + location.search }} />;
  return children ? <>{children}</> : <Outlet />;
}

/** Redirects authenticated users away from auth pages. */
export function GuestRoute({ children }: { children?: React.ReactNode }) {
  const session = useAuthStore((s) => s.session);
  const initialized = useAuthStore((s) => s.initialized);
  if (!initialized) return <FullScreenLoader />;
  if (session) return <Navigate to={ROUTES.dashboard} replace />;
  return children ? <>{children}</> : <Outlet />;
}

import { lazy } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { GuestRoute, ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { useAuthStore } from '@/store/authStore';
import { FullScreenLoader } from '@/components/common/PageSkeleton';
import { ROUTES } from '@/lib/constants';
import { RouteErrorBoundary } from './RouteErrorBoundary';
import { Suspense } from 'react';

const Login = lazy(() => import('@/pages/Login'));
const Register = lazy(() => import('@/pages/Register'));
const ForgotPassword = lazy(() => import('@/pages/ForgotPassword'));
const ResetPassword = lazy(() => import('@/pages/ResetPassword'));
const AuthCallback = lazy(() => import('@/pages/AuthCallback'));
const Dashboard = lazy(() => import('@/pages/Dashboard'));
const Applications = lazy(() => import('@/pages/Applications'));
const ApplicationDetailPage = lazy(() => import('@/pages/ApplicationDetailPage'));
const Analytics = lazy(() => import('@/pages/Analytics'));
const Settings = lazy(() => import('@/pages/Settings'));
const NotFound = lazy(() => import('@/pages/NotFound'));

function RootRedirect() {
  const session = useAuthStore((s) => s.session);
  const initialized = useAuthStore((s) => s.initialized);
  if (!initialized) return <FullScreenLoader />;
  return <Navigate to={session ? ROUTES.dashboard : ROUTES.login} replace />;
}

const withSuspense = (el: React.ReactNode) => <Suspense fallback={<FullScreenLoader />}>{el}</Suspense>;

export const router = createBrowserRouter([
  { path: ROUTES.home, element: <RootRedirect />, errorElement: <RouteErrorBoundary /> },
  {
    element: <GuestRoute />,
    errorElement: <RouteErrorBoundary />,
    children: [
      { path: ROUTES.login, element: withSuspense(<Login />) },
      { path: ROUTES.register, element: withSuspense(<Register />) },
      { path: ROUTES.forgotPassword, element: withSuspense(<ForgotPassword />) },
    ],
  },
  { path: ROUTES.authCallback, element: withSuspense(<AuthCallback />), errorElement: <RouteErrorBoundary /> },
  { path: ROUTES.resetPassword, element: withSuspense(<ResetPassword />), errorElement: <RouteErrorBoundary /> },
  {
    element: <ProtectedRoute />,
    errorElement: <RouteErrorBoundary />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: ROUTES.dashboard, element: <Dashboard /> },
          { path: ROUTES.applications, element: <Applications /> },
          { path: '/applications/:id', element: <ApplicationDetailPage /> },
          { path: ROUTES.analytics, element: <Analytics /> },
          { path: ROUTES.settings, element: <Settings /> },
          { path: '*', element: <NotFound /> },
        ],
      },
    ],
  },
]);

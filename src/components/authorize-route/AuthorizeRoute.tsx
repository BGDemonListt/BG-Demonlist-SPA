import { type PropsWithChildren } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../../contexts/AuthContext';
import { RoutePage } from '../../types';
import Spinner from '../spinner/Spinner';

function FullPageLoader() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <Spinner size="lg" />
    </div>
  );
}

export function ProtectedRoute({ children }: PropsWithChildren) {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <FullPageLoader />;

  if (!isAuthenticated) {
    const redirect = encodeURIComponent(
      `${location.pathname}${location.search}`,
    );
    return <Navigate to={`${RoutePage.LOGIN}?redirect=${redirect}`} replace />;
  }

  return children ? <>{children}</> : <Outlet />;
}

export function GuestOnlyRoute({ children }: PropsWithChildren) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) return <FullPageLoader />;

  if (isAuthenticated) {
    return <Navigate to={RoutePage.HOME} replace />;
  }

  return children ? <>{children}</> : <Outlet />;
}

export function AdminRoute({ children }: PropsWithChildren) {
  const { isAuthenticated, isAdmin, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <FullPageLoader />;

  if (!isAuthenticated) {
    const redirect = encodeURIComponent(
      `${location.pathname}${location.search}`,
    );
    return <Navigate to={`${RoutePage.LOGIN}?redirect=${redirect}`} replace />;
  }

  if (!isAdmin) {
    return <Navigate to={RoutePage.HOME} replace />;
  }

  return children ? <>{children}</> : <Outlet />;
}

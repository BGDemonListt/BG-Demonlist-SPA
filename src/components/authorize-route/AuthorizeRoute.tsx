import { type PropsWithChildren } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../../contexts/AuthContext';
import { RoutePage } from '../../types';
import { getSafeRedirectPath } from '../../utils';
import { PendingRouteSkeleton } from '../skeleton/RouteHandoff';

export function ProtectedRoute({ children }: PropsWithChildren) {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <PendingRouteSkeleton />;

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
  const location = useLocation();
  const redirectTo = getSafeRedirectPath(
    new URLSearchParams(location.search).get('redirect'),
    RoutePage.HOME,
  );

  if (isLoading) return <PendingRouteSkeleton />;

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  return children ? <>{children}</> : <Outlet />;
}

export function AdminRoute({ children }: PropsWithChildren) {
  const { isAuthenticated, isAdmin, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <PendingRouteSkeleton admin />;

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

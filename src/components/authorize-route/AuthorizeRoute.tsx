import { type PropsWithChildren } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../../contexts/AuthContext';
import { RoutePage } from '../../types';
import { getSafeRedirectPath } from '../../utils';
import { AuthorizationHandoff } from '../skeleton/RouteHandoff';

export function ProtectedRoute({ children }: PropsWithChildren) {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (!isLoading && !isAuthenticated) {
    const redirect = encodeURIComponent(
      `${location.pathname}${location.search}`,
    );
    return <Navigate to={`${RoutePage.LOGIN}?redirect=${redirect}`} replace />;
  }

  return (
    <AuthorizationHandoff isLoading={isLoading}>
      {!isLoading && (children || <Outlet />)}
    </AuthorizationHandoff>
  );
}

export function GuestOnlyRoute({ children }: PropsWithChildren) {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();
  const redirectTo = getSafeRedirectPath(
    new URLSearchParams(location.search).get('redirect'),
    RoutePage.HOME,
  );

  if (!isLoading && isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  return (
    <AuthorizationHandoff isLoading={isLoading}>
      {!isLoading && (children || <Outlet />)}
    </AuthorizationHandoff>
  );
}

export function AdminRoute({ children }: PropsWithChildren) {
  const { isAuthenticated, isAdmin, isLoading } = useAuth();
  const location = useLocation();

  if (!isLoading && !isAuthenticated) {
    const redirect = encodeURIComponent(
      `${location.pathname}${location.search}`,
    );
    return <Navigate to={`${RoutePage.LOGIN}?redirect=${redirect}`} replace />;
  }

  if (!isLoading && !isAdmin) {
    return <Navigate to={RoutePage.HOME} replace />;
  }

  return (
    <AuthorizationHandoff isLoading={isLoading} admin>
      {!isLoading && (children || <Outlet />)}
    </AuthorizationHandoff>
  );
}

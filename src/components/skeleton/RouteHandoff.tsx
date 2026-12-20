import { isValidElement, type PropsWithChildren, type ReactElement } from 'react';
import { useLocation, useMatches } from 'react-router';
import { AdminLayoutSkeleton, AdminSectionSkeleton } from '../../pages/admin/AdminSkeletons';
import SkeletonHandoff from './SkeletonHandoff';
import SkeletonSuspense from './SkeletonSuspense';

export function RouteHandoff({ fallback, children }: PropsWithChildren<{ fallback: ReactElement }>) {
  const { pathname } = useLocation();

  return (
    <SkeletonSuspense key={pathname} fallback={fallback}>{children}</SkeletonSuspense>
  );
}

export function AuthorizationHandoff({ admin = false, isLoading, children }: PropsWithChildren<{ admin?: boolean; isLoading: boolean }>) {
  const handle = useMatches().at(-1)?.handle;
  const matchedFallback = handle && typeof handle === 'object' && 'fallback' in handle
    ? handle.fallback
    : null;
  const fallback = isValidElement(matchedFallback) ? matchedFallback : null;
  const pending = admin ? (
    <AdminLayoutSkeleton>{fallback ?? <AdminSectionSkeleton section="records" />}</AdminLayoutSkeleton>
  ) : fallback;

  return (
    <SkeletonHandoff isLoading={isLoading} fallback={pending}>
      {children}
    </SkeletonHandoff>
  );
}

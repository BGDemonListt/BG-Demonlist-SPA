import { isValidElement, Suspense, type PropsWithChildren, type ReactElement } from 'react';
import { useLocation, useMatches } from 'react-router';
import { AdminLayoutSkeleton, AdminSectionSkeleton } from '../../pages/admin/AdminSkeletons';
import SkeletonLoading from './SkeletonLoading';

export function RouteHandoff({ fallback, children }: PropsWithChildren<{ fallback: ReactElement }>) {
  const { pathname } = useLocation();

  return (
    <Suspense key={pathname} fallback={<SkeletonLoading>{fallback}</SkeletonLoading>}>
      <div className="bgdl-skeleton-reveal">{children}</div>
    </Suspense>
  );
}

export function PendingRouteSkeleton({ admin = false }: { admin?: boolean }) {
  const handle = useMatches().at(-1)?.handle;
  const fallback = handle && typeof handle === 'object' && 'fallback' in handle
    ? handle.fallback
    : null;

  return (
    <SkeletonLoading>
      {admin ? (
        <AdminLayoutSkeleton>
          {isValidElement(fallback) ? fallback : <AdminSectionSkeleton section="records" />}
        </AdminLayoutSkeleton>
      ) : isValidElement(fallback) ? fallback : null}
    </SkeletonLoading>
  );
}

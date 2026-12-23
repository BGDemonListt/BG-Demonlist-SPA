import type { PropsWithChildren } from 'react';
import Card from '../../components/card/Card';
import Skeleton from '../../components/skeleton/Skeleton';
import SkeletonRows from '../../components/skeleton/SkeletonRows';

const ROW_LAYOUTS = {
  records: { count: 4, height: 'h-[126px] lg:h-[88px]' },
  demons: { count: 4, height: 'h-[108px] sm:h-[72px]' },
  mapPacks: { count: 4, height: 'h-[72px]' },
  events: { count: 4, height: 'h-[120px] sm:h-[88px]' },
  claims: { count: 3, height: 'h-[104px] sm:h-[80px]' },
  users: { count: 4, height: 'h-[126px] lg:h-[88px]' },
  tags: { count: 6, height: 'h-[60px]', grid: 'sm:grid-cols-2 lg:grid-cols-3' },
  badges: { count: 6, height: 'h-[88px]', grid: 'md:grid-cols-2' },
} as const;

type AdminSection = keyof typeof ROW_LAYOUTS;

export function AdminRowsSkeleton({ section }: { section: AdminSection }) {
  const layout = ROW_LAYOUTS[section];
  return (
    <SkeletonRows count={layout.count} rowClassName={layout.height}
      className={'grid gap-3' + ('grid' in layout ? ` ${layout.grid}` : '')} />
  );
}

export function AdminSectionSkeleton({ section }: { section: AdminSection }) {
  const isCatalog = section === 'tags' || section === 'badges';
  const hasFilters = section === 'records' || section === 'users' || section === 'claims';

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {hasFilters ? (
          <SkeletonRows count={4} className="flex flex-wrap gap-2" rowClassName="h-9 w-16 sm:w-20 rounded-full" />
        ) : <Skeleton className="h-5 w-36" />}
        {section !== 'claims' && <Skeleton className="h-[34px] w-28 rounded-full" />}
      </div>
      {!isCatalog && <Skeleton className="h-14" />}
      <Card variant="box" className="p-4 sm:p-6"><AdminRowsSkeleton section={section} /></Card>
      {section === 'claims' && <Skeleton className="h-48 rounded-2xl" />}
    </div>
  );
}

export function AdminLayoutSkeleton({ children }: PropsWithChildren) {
  return (
    <div className="bgdl-container py-7 sm:py-10 flex flex-col gap-6">
      <Skeleton className="h-[74px] rounded-2xl" />
      <div className="grid gap-4 rounded-2xl border border-box-outline bg-box p-4 sm:p-5 lg:grid-cols-[1.2fr_1fr_1.1fr] lg:gap-5">
        {[3, 2, 2].map((count, index) => (
          <div className="flex flex-col gap-2.5" key={index}>
            <Skeleton className="h-3 w-24" />
            <SkeletonRows count={count} className="flex flex-wrap gap-2" rowClassName="h-10 w-20 rounded-lg" />
          </div>
        ))}
      </div>
      {children}
    </div>
  );
}

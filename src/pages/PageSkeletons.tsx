import type { PropsWithChildren } from 'react';
import { useSearchParams } from 'react-router';
import Card from '../components/card/Card';
import Skeleton from '../components/skeleton/Skeleton';
import SkeletonRows from '../components/skeleton/SkeletonRows';
import { DEMONS_PAGE_SIZE, PLAYERS_PAGE_SIZE } from '../constants';
import { cn } from '../utils';

function PageFrame({ children, className }: PropsWithChildren<{ className?: string }>) {
  return (
    <div className={cn('bgdl-container py-7 sm:py-10 flex flex-col gap-5 sm:gap-6', className)}>
      {children}
    </div>
  );
}

function BannerSkeleton() {
  return (
    <div aria-hidden="true" className="h-[74px] rounded-2xl bg-box-red border border-box-red-outline flex items-center justify-center">
      <Skeleton className="h-7 w-40 bg-red/15 border-red/15" />
    </div>
  );
}

export function DemonRowsSkeleton({ count = DEMONS_PAGE_SIZE }: { count?: number }) {
  return (
    <div className="flex flex-col gap-4" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="min-h-[140px] sm:min-h-[160px] rounded-2xl border-2 border-box-outline bg-box flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-6 sm:px-9 py-5">
          <div className="flex flex-col gap-1 w-full sm:max-w-xs">
            <Skeleton className="h-[30px] sm:h-[45px] w-3/4" />
            <Skeleton className="h-5 sm:h-6 w-2/5" />
          </div>
          <Skeleton className="h-[30px] sm:h-[42px] w-12 sm:w-16" />
        </div>
      ))}
    </div>
  );
}

export function LeaderboardRowsSkeleton() {
  return (
    <div className="flex flex-col gap-2.5" aria-hidden="true">
      {Array.from({ length: PLAYERS_PAGE_SIZE }, (_, index) => (
        <div key={index} className="h-[52px] rounded-xl bg-content-box flex items-center justify-between gap-3 px-4 sm:px-5">
          <div className="flex flex-1 items-center gap-3 sm:gap-5">
            <Skeleton className="h-4 w-9" />
            <Skeleton className="h-5 w-3/5 max-w-36" />
          </div>
          <Skeleton className="h-4 w-16" />
        </div>
      ))}
    </div>
  );
}

export function EventRowsSkeleton() {
  return <SkeletonRows count={3} className="flex flex-col gap-5" rowClassName="h-[210px] rounded-2xl" />;
}

export function HomeStatsSkeleton() {
  return <SkeletonRows count={4} className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4" rowClassName="h-[60px] sm:h-[68px]" />;
}

export function HomeSkeleton() {
  return (
    <>
      <div className="-mt-[88px] sm:-mt-[98px] rounded-b-3xl bg-linear-to-b from-transparent to-box">
        <div className="bgdl-container pt-[144px] sm:pt-[180px] lg:pt-[220px] pb-8 sm:pb-10 flex flex-col items-center">
          <Skeleton className="h-[66px] sm:h-[106px] lg:h-[136px] w-full max-w-3xl" />
          <Skeleton className="mt-5 h-5 w-3/4 max-w-md" />
          <Skeleton className="mt-7 h-[46px] w-48 rounded-full" />
          <div className="mt-12 sm:mt-16 w-full max-w-5xl"><HomeStatsSkeleton /></div>
        </div>
      </div>
      <div className="bgdl-container py-10 sm:py-14 flex flex-col gap-5">
        <BannerSkeleton />
        <Skeleton className="h-[460px] sm:h-[480px] rounded-2xl" />
      </div>
    </>
  );
}

export function DemonListSkeleton() {
  return (
    <PageFrame>
      <BannerSkeleton />
      <div className="grid lg:grid-cols-[minmax(380px,1.25fr)_1fr_auto] gap-3.5">
        <Skeleton className="h-14" />
        <Skeleton className="h-14" />
        <Skeleton className="h-14 lg:w-36" />
      </div>
      <DemonRowsSkeleton />
    </PageFrame>
  );
}

export function LevelVictorRowsSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      <div className="hidden md:grid grid-cols-[90px_1fr_140px] items-center gap-4 px-5 pb-1 h-6">
        <Skeleton className="h-3 w-14" />
        <Skeleton className="h-3 w-14" />
        <Skeleton className="h-3 w-12 justify-self-end" />
      </div>
      <SkeletonRows count={3} className="flex flex-col gap-2.5" rowClassName="h-[54px]" />
    </div>
  );
}

export function LevelDetailSkeleton() {
  return (
    <PageFrame>
      <Skeleton className="h-[140px] sm:h-[160px] rounded-2xl" />
      <Skeleton className="h-[178px] lg:h-[118px] rounded-2xl" />
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(380px,500px)_1fr] gap-5">
        <Skeleton className="aspect-video lg:aspect-auto lg:min-h-[278px] rounded-2xl" />
        <Skeleton className="min-h-[278px] rounded-2xl" />
      </div>
      <div className="flex flex-col gap-5">
        <BannerSkeleton />
        <Card variant="box" className="p-4 sm:p-7"><LevelVictorRowsSkeleton /></Card>
      </div>
    </PageFrame>
  );
}

export function LeaderboardSkeleton() {
  return (
    <PageFrame>
      <div className="grid grid-cols-1 xl:grid-cols-[540px_1fr] gap-8 xl:gap-10 items-start">
        <Skeleton className="order-1 xl:order-2 w-full max-w-[580px] xl:max-w-[660px] aspect-square justify-self-center rounded-[35%]" />
        <div className="order-2 xl:order-1 flex flex-col gap-5">
          <BannerSkeleton />
          <SkeletonRows count={2} className="grid sm:grid-cols-[1fr_200px] gap-3.5" rowClassName="h-14" />
          <Card variant="box" className="p-4 sm:p-6"><LeaderboardRowsSkeleton /></Card>
        </div>
      </div>
    </PageFrame>
  );
}

export function ProfileSkeleton() {
  return (
    <PageFrame className="gap-6 sm:gap-7">
      <Skeleton className="h-[150px] sm:h-[172px] rounded-2xl" />
      <Skeleton className="h-[172px] lg:h-[108px] rounded-2xl" />
      <Skeleton className="h-[58px]" />
      <Skeleton className="h-14 rounded-2xl" />
      <Skeleton className="h-[124px] rounded-2xl" />
      <Skeleton className="h-[156px] rounded-2xl" />
    </PageFrame>
  );
}

export function MapPackCardsSkeleton() {
  return (
    <SkeletonRows count={6} rowClassName="h-28 rounded-2xl"
      className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3" />
  );
}

export function MapPacksSkeleton() {
  return (
    <PageFrame>
      <BannerSkeleton />
      <div className="grid gap-3 sm:grid-cols-[1fr_12rem] sm:items-end">
        <Skeleton className="h-14" />
        <Skeleton className="h-[70px]" />
      </div>
      <MapPackCardsSkeleton />
    </PageFrame>
  );
}

export function CalculatorSkeleton() {
  return (
    <PageFrame>
      <BannerSkeleton />
      <Skeleton className="h-32 rounded-2xl" />
      <SkeletonRows count={4} className="grid grid-cols-2 lg:grid-cols-4 gap-4" rowClassName="h-[110px] rounded-2xl" />
      <SkeletonRows count={2} className="grid lg:grid-cols-2 gap-5 sm:gap-6" rowClassName="h-[400px] rounded-2xl" />
    </PageFrame>
  );
}

export function EventsSkeleton() {
  return (
    <PageFrame>
      <BannerSkeleton />
      <Skeleton className="h-14" />
      <EventRowsSkeleton />
    </PageFrame>
  );
}

export function RouletteSkeleton() {
  return (
    <PageFrame>
      <BannerSkeleton />
      <div className="grid lg:grid-cols-[minmax(0,1fr)_320px] gap-6 items-start">
        <div className="order-2 lg:order-1 flex flex-col gap-5">
          <Skeleton className="h-[116px] rounded-2xl" />
          <Skeleton className="h-[258px] rounded-2xl" />
        </div>
        <Skeleton className="order-1 lg:order-2 h-[316px] rounded-2xl" />
      </div>
    </PageFrame>
  );
}

export function RulesSkeletonContent() {
  return (
    <div className="flex flex-col gap-5">
      <BannerSkeleton />
      <Card variant="box" className="p-5 sm:p-8 flex flex-col gap-5">
        <Skeleton className="h-6 w-48 max-w-full" />
        <SkeletonRows count={3} className="flex flex-col gap-3" rowClassName="h-3 last:w-3/4" />
        <Skeleton className="h-6 w-56 max-w-full mt-2" />
        <SkeletonRows count={4} className="flex flex-col gap-3" rowClassName="h-3 last:w-2/3" />
      </Card>
    </div>
  );
}

export function RulesSkeleton() {
  return <div className="bgdl-container py-8 sm:py-12"><RulesSkeletonContent /></div>;
}

export function AuthSkeleton({ fields, oauth = false }: { fields: number; oauth?: boolean }) {
  return (
    <section className="bgdl-container py-10 sm:py-16 flex flex-col items-center justify-center min-h-[72vh]">
      <div className="w-full max-w-lg flex flex-col gap-5">
        <div className="flex flex-col items-center gap-3">
          <Skeleton className="size-14 rounded-2xl" />
          <div className="w-full"><BannerSkeleton /></div>
        </div>
        <Card variant="box" className="p-6 sm:p-8 flex flex-col gap-6">
          <Skeleton className="mx-auto h-4 w-3/4" />
          <div className="flex flex-col gap-4">
            {Array.from({ length: fields }, (_, index) => (
              <div key={index} className="flex flex-col gap-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-12" />
              </div>
            ))}
            <Skeleton className="h-[42px] rounded-full" />
            {oauth && <Skeleton className="mt-4 h-[42px] rounded-full" />}
          </div>
        </Card>
        <Skeleton className="mx-auto h-4 w-2/5" />
      </div>
    </section>
  );
}

export function ForgottenPasswordSkeleton() {
  const [params] = useSearchParams();
  return <AuthSkeleton fields={params.get('token') ? 2 : 1} />;
}

export function AuthCallbackSkeleton({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-8">
      <Skeleton className="size-8 rounded-full" />
      {label ? <p className="text-sm text-text-gray" role="status">{label}</p> : <Skeleton className="h-5 w-44 max-w-full" />}
    </div>
  );
}

export function AuthCallbackPageSkeleton() {
  return (
    <section className="bgdl-container py-10 sm:py-16 flex items-center justify-center min-h-[72vh]">
      <div className="w-full max-w-lg flex flex-col gap-5">
        <Skeleton className="mx-auto size-14 rounded-2xl" />
        <BannerSkeleton />
        <Card variant="box" className="p-6 sm:p-8"><AuthCallbackSkeleton /></Card>
      </div>
    </section>
  );
}

export function ProfileSettingsSkeleton() {
  return (
    <PageFrame className="gap-6 sm:gap-7">
      <BannerSkeleton />
      <SkeletonRows count={3} className="grid md:grid-cols-3 gap-4" rowClassName="h-[58px]" />
      <SkeletonRows count={2} className="flex flex-col gap-4" rowClassName="h-[126px] rounded-2xl" />
      <Skeleton className="h-[260px] rounded-2xl" />
    </PageFrame>
  );
}

export function SubmitRecordSkeleton() {
  return (
    <PageFrame>
      <BannerSkeleton />
      <Skeleton className="h-[58px]" />
      <Card variant="box" className="px-5 py-7 sm:px-10 sm:py-10">
        <div className="max-w-4xl mx-auto flex flex-col gap-6">
          <SkeletonRows count={3} className="flex flex-col gap-6" rowClassName="h-[72px]" />
          <Skeleton className="h-28" />
          <Skeleton className="h-[42px] w-[200px] mx-auto rounded-full" />
        </div>
      </Card>
    </PageFrame>
  );
}

export function NotFoundSkeleton() {
  return (
    <section className="bgdl-container py-16 sm:py-24 flex items-center justify-center min-h-[65vh]">
      <Card variant="box" className="w-full max-w-xl p-8 sm:p-12 flex flex-col items-center gap-5">
        <Skeleton className="size-16 rounded-2xl" />
        <Skeleton className="h-20 w-40" />
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-10 w-full" />
        <SkeletonRows count={2} className="flex gap-3 w-full max-w-xs" rowClassName="h-[42px] flex-1 rounded-full" />
      </Card>
    </section>
  );
}

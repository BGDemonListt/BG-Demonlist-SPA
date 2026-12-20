import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { getButtonClasses } from '../../../components/button/buttonStyles';
import QueryError from '../../../components/query-error/QueryError';
import SectionBanner from '../../../components/section-banner/SectionBanner';
import Skeleton from '../../../components/skeleton/Skeleton';
import SkeletonHandoff from '../../../components/skeleton/SkeletonHandoff';
import { useEventBannerImage } from '../../../hooks/events/useEventBannerImage';
import {
  buildLevelDetailRoute,
  Locale,
  RoutePage,
  type IBadge,
  type ICommunityEvent,
  type IDemonOption,
} from '../../../types';
import {
  formatEventTimeLabel,
  getEventProgressPercent,
  resolveApiFileUrl,
} from '../../../utils';
import EventCarouselControls from './EventCarouselControls';

interface HomeEventsCarouselProps {
  events: ICommunityEvent[];
  demons: IDemonOption[];
  badges: IBadge[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}

export function HomeEventsCarousel({
  events,
  demons,
  badges,
  isLoading,
  isError,
  onRetry,
}: HomeEventsCarouselProps) {
  const { t, i18n } = useTranslation();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const isBg = !i18n.language?.toLowerCase().startsWith(Locale.EN);
  const count = events.length;

  useEffect(() => {
    if (count <= 1 || isPaused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, 7000);
    return () => window.clearInterval(timer);
  }, [count, isPaused]);

  useEffect(() => {
    const tick = window.setInterval(() => setNowMs(Date.now()), 60000);
    return () => window.clearInterval(tick);
  }, []);

  const safeIndex = count > 0 ? activeIndex % count : 0;
  const activeEvent = events[safeIndex] ?? null;
  const linkedDemon = activeEvent?.demonId
    ? demons.find((d) => d.id === activeEvent.demonId)
    : undefined;
  const linkedBadge = activeEvent?.badgeId
    ? badges.find((b) => b.id === activeEvent.badgeId)
    : undefined;
  const targetLevelId = linkedDemon?.levelId ?? activeEvent?.demonLevelId;
  const {
    bannerSrc: activeBannerSrc,
    handleBannerError,
    handleBannerLoad,
  } = useEventBannerImage(activeEvent, targetLevelId);
  const activeBadgeSrc = resolveApiFileUrl(activeEvent?.badgeImage) ?? undefined;

  return (
    <section className="flex flex-col gap-5">
      <SectionBanner
        title={t('home.events.title')}
        as="h2"
        align="left"
        action={
          <Link to={RoutePage.EVENTS} className={getButtonClasses('outline')}>
            {t('home.events.viewAll')}
          </Link>
        }
      />

      <SkeletonHandoff isLoading={isLoading} fallback={<Skeleton className="h-[460px] sm:h-[480px] w-full rounded-2xl" />}>
        {isError ? (
          <QueryError onRetry={onRetry} />
        ) : !activeEvent ? (
          <p className="text-text-gray text-center py-8">{t('events.empty')}</p>
        ) : (
          <div
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            className="relative overflow-hidden rounded-2xl border-2 border-box-outline bg-box h-[460px] sm:h-[480px] flex flex-col justify-between p-6 sm:p-10"
          >
            {activeBannerSrc && (
              <img
                src={activeBannerSrc}
                alt={isBg ? activeEvent.titleBg : activeEvent.titleEn}
                onLoad={handleBannerLoad}
                onError={handleBannerError}
                className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none transition-opacity duration-500"
              />
            )}
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none bg-gradient-to-b from-[#14141a]/45 via-[#14141a]/70 to-[#14141a]/95"
            />

            <div className="relative z-10 flex-1 min-h-0 flex flex-col items-center justify-center text-center gap-3.5 sm:gap-4 max-w-4xl mx-auto">
              <h3 className="text-white font-semibold text-2xl sm:text-3xl lg:text-4xl leading-snug line-clamp-3">
                {isBg
                  ? activeEvent.titleBg || activeEvent.titleEn
                  : activeEvent.titleEn || activeEvent.titleBg}
              </h3>
              {(activeEvent.descriptionBg || activeEvent.descriptionEn) && (
                <p className="text-text-gray text-sm sm:text-base max-w-3xl leading-relaxed line-clamp-5">
                  {isBg
                    ? activeEvent.descriptionBg || activeEvent.descriptionEn
                    : activeEvent.descriptionEn || activeEvent.descriptionBg}
                </p>
              )}
              <div className="mt-1 h-[44px] flex items-center justify-center shrink-0">
                {targetLevelId && (
                  <Link
                    to={buildLevelDetailRoute(targetLevelId)}
                    className={getButtonClasses('primary', 'md')}
                  >
                    {t('events.viewLevel')}
                  </Link>
                )}
              </div>
            </div>

            <EventCarouselControls
              events={events}
              activeIndex={safeIndex}
              isBg={isBg}
              timeLabel={formatEventTimeLabel(activeEvent, nowMs, t)}
              progressPercent={getEventProgressPercent(activeEvent, nowMs)}
              badgeImage={activeBadgeSrc}
              badge={linkedBadge}
              badgeLabel={activeEvent.badgeLabel ?? linkedBadge?.name ?? ''}
              onPrev={() => setActiveIndex((prev) => (prev - 1 + count) % count)}
              onNext={() => setActiveIndex((prev) => (prev + 1) % count)}
              onSelect={setActiveIndex}
            />
          </div>
        )}
      </SkeletonHandoff>
    </section>
  );
}

export default HomeEventsCarousel;

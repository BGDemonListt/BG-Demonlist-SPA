import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { getButtonClasses } from '../../../components/button/buttonStyles';
import SectionBanner from '../../../components/section-banner/SectionBanner';
import Skeleton from '../../../components/skeleton/Skeleton';
import {
  buildLevelDetailRoute,
  Locale,
  RoutePage,
  type ICommunityEvent,
} from '../../../types';
import { formatEventTimeLabel, getEventProgressPercent } from '../../../utils';
import EventCarouselControls from './EventCarouselControls';

interface HomeEventsCarouselProps {
  events: ICommunityEvent[];
  isLoading: boolean;
}

export function HomeEventsCarousel({
  events,
  isLoading,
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

      {isLoading || !activeEvent ? (
        <Skeleton className="h-[320px] sm:h-[350px] w-full rounded-2xl" />
      ) : (
        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="relative overflow-hidden rounded-2xl border-2 border-box-outline bg-box min-h-[320px] sm:min-h-[350px] flex flex-col justify-between p-6 sm:p-10"
        >
          {activeEvent.bannerImage && (
            <img
              src={activeEvent.bannerImage}
              alt={isBg ? activeEvent.titleBg : activeEvent.titleEn}
              className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none transition-opacity duration-500"
            />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none bg-gradient-to-b from-[#14141a]/45 via-[#14141a]/70 to-[#14141a]/95"
          />

          <div className="relative z-10 my-auto py-4 flex flex-col items-center text-center gap-4 max-w-3xl mx-auto">
            <h3 className="text-white font-semibold text-2xl sm:text-4xl leading-tight">
              {isBg ? activeEvent.titleBg : activeEvent.titleEn}
            </h3>
            <p className="text-text-gray text-sm sm:text-base max-w-2xl leading-relaxed">
              {isBg ? activeEvent.descriptionBg : activeEvent.descriptionEn}
            </p>
            <Link
              to={buildLevelDetailRoute(activeEvent.demonLevelId)}
              className={getButtonClasses('primary', 'md', 'mt-1')}
            >
              {t('events.viewLevel')}
            </Link>
          </div>

          <EventCarouselControls
            events={events}
            activeIndex={safeIndex}
            isBg={isBg}
            timeLabel={formatEventTimeLabel(activeEvent, nowMs, t)}
            progressPercent={getEventProgressPercent(activeEvent, nowMs)}
            badgeImage={activeEvent.badgeImage}
            badgeLabel={activeEvent.badgeLabel}
            onPrev={() => setActiveIndex((prev) => (prev - 1 + count) % count)}
            onNext={() => setActiveIndex((prev) => (prev + 1) % count)}
            onSelect={setActiveIndex}
          />
        </div>
      )}
    </section>
  );
}

export default HomeEventsCarousel;

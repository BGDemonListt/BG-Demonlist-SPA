import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import SectionBanner from '../../components/section-banner/SectionBanner';
import Skeleton from '../../components/skeleton/Skeleton';
import { useFetchEvents } from '../../hooks/events/useFetchEvents';
import EventBannerCard from './components/EventBannerCard';

export function Events() {
  const { t } = useTranslation();
  const { data: events = [], isLoading } = useFetchEvents();
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const tick = window.setInterval(() => setNowMs(Date.now()), 60000);
    return () => window.clearInterval(tick);
  }, []);

  return (
    <div className="bgdl-container py-7 sm:py-10 flex flex-col gap-5 sm:gap-6">
      <SectionBanner title={t('events.title')} as="h1" />

      {isLoading ? (
        <div className="flex flex-col gap-5">
          {Array.from({ length: 3 }).map((_, idx) => (
            <Skeleton key={idx} className="h-[215px] w-full rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          {events.map((event) => (
            <EventBannerCard key={event.id} event={event} nowMs={nowMs} />
          ))}
        </div>
      )}
    </div>
  );
}

export default Events;

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Pagination from '../../components/pagination/Pagination';
import QueryError from '../../components/query-error/QueryError';
import SearchInput from '../../components/search-input/SearchInput';
import SectionBanner from '../../components/section-banner/SectionBanner';
import Skeleton from '../../components/skeleton/Skeleton';
import { useFetchBadges } from '../../hooks/badges/useFetchBadges';
import { useFetchDemonOptions } from '../../hooks/demons/useFetchDemonOptions';
import { useFetchEvents } from '../../hooks/events/useFetchEvents';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import EventBannerCard from './components/EventBannerCard';

export function Events() {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 250);
  const [page, setPage] = useState(1);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const { data, isLoading, isError, refetch } = useFetchEvents({
    search: debouncedSearch,
    page,
  });
  const { data: demons = [] } = useFetchDemonOptions();
  const { data: badges = [] } = useFetchBadges();

  useEffect(() => {
    const tick = window.setInterval(() => setNowMs(Date.now()), 60000);
    return () => window.clearInterval(tick);
  }, []);

  const events = data?.content ?? [];

  return (
    <div className="bgdl-container py-7 sm:py-10 flex flex-col gap-5 sm:gap-6">
      <SectionBanner title={t('events.title')} as="h1" />

      <SearchInput
        value={search}
        onChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        onClear={() => {
          setSearch('');
          setPage(1);
        }}
        placeholder={t('events.search')}
        clearAriaLabel={t('events.clearSearch')}
      />

      {isError ? (
        <QueryError onRetry={() => void refetch()} />
      ) : isLoading ? (
        <div className="flex flex-col gap-5">
          {Array.from({ length: 3 }).map((_, idx) => (
            <Skeleton key={idx} className="h-[215px] w-full rounded-2xl" />
          ))}
        </div>
      ) : events.length > 0 ? (
        <div className="flex flex-col gap-5">
          {events.map((event) => (
            <EventBannerCard
              key={event.id}
              event={event}
              demon={demons.find((d) => d.id === event.demonId)}
              badge={badges.find((b) => b.id === event.badgeId)}
              nowMs={nowMs}
            />
          ))}
        </div>
      ) : (
        <p className="text-text-gray text-center py-10">{t('events.empty')}</p>
      )}

      <Pagination
        currentPage={page}
        totalPages={data?.totalPages ?? 0}
        onPageChange={setPage}
      />
    </div>
  );
}

export default Events;

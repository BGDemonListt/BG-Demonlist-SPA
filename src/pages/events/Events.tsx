import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Pagination from '../../components/pagination/Pagination';
import QueryError from '../../components/query-error/QueryError';
import SearchInput from '../../components/search-input/SearchInput';
import SectionBanner from '../../components/section-banner/SectionBanner';
import Skeleton from '../../components/skeleton/Skeleton';
import { useFetchEvents } from '../../hooks/events/useFetchEvents';
import { useFetchBadges } from '../../hooks/badges/useFetchBadges';
import { useFetchDemonOptions } from '../../hooks/demons/useFetchDemonOptions';
import EventCard from './components/EventCard';

export default function Events() {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, refetch } = useFetchEvents({ search, page });
  const { data: demons = [] } = useFetchDemonOptions();
  const { data: badges = [] } = useFetchBadges();
  return (
    <div className="bgdl-container py-7 sm:py-10 flex flex-col gap-6">
      <SectionBanner title={t('nav.events')} as="h1" />
      <SearchInput value={search} onChange={(value) => { setSearch(value); setPage(1); }}
        onClear={() => { setSearch(''); setPage(1); }} placeholder={t('events.search')}
        clearAriaLabel={t('events.clearSearch')} />
      {isError ? <QueryError onRetry={() => void refetch()} /> : isLoading ? (
        <Skeleton className="h-48 w-full rounded-2xl" />
      ) : data?.content.length ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {data.content.map((event) => <EventCard key={event.id} event={event}
            demon={demons.find((demon) => demon.id === event.demonId)}
            badge={badges.find((badge) => badge.id === event.badgeId)} />)}
        </div>
      ) : <p className="text-text-gray text-center py-10">{t('events.empty')}</p>}
      <Pagination currentPage={page} totalPages={data?.totalPages ?? 0} onPageChange={setPage} />
    </div>
  );
}

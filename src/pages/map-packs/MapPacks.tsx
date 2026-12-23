import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Pagination from '../../components/pagination/Pagination';
import QueryError from '../../components/query-error/QueryError';
import SearchInput from '../../components/search-input/SearchInput';
import SectionBanner from '../../components/section-banner/SectionBanner';
import SkeletonHandoff from '../../components/skeleton/SkeletonHandoff';
import { useFetchMapPacks } from '../../hooks/map-packs/useMapPacks';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import type { IMapPackTier } from '../../types/interfaces/map-pack.interface';
import { MapPackCardsSkeleton } from '../PageSkeletons';
import MapPackCard from './components/MapPackCard';
import TierPicker from './components/TierPicker';

export default function MapPacks() {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [tier, setTier] = useState<IMapPackTier | null>(null);
  const debouncedSearch = useDebouncedValue(search.trim(), 250);
  const query = useFetchMapPacks(debouncedSearch, page, 18, tier?.id);

  const updateSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  return (
    <div className="bgdl-container flex flex-col gap-5 py-7 sm:gap-6 sm:py-10">
      <SectionBanner title={t('mapPacks.title')} as="h1" />
      <div className="grid gap-3 sm:grid-cols-[1fr_minmax(12rem,auto)] sm:items-end">
        <SearchInput
          value={search}
          onChange={updateSearch}
          onClear={() => updateSearch('')}
          placeholder={t('mapPacks.search')}
          clearAriaLabel={t('mapPacks.clearSearch')}
        />
        <TierPicker label={t('mapPacks.tiers.filter')} emptyLabel={t('mapPacks.tiers.all')}
          value={tier} onChange={(next) => { setTier(next); setPage(1); }} />
      </div>
      <SkeletonHandoff isLoading={query.isLoading} fallback={<MapPackCardsSkeleton />}>
        {query.data?.content.length ? (
          <div className="grid items-start gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
            {query.data.content.map((pack) => <MapPackCard key={pack.id} pack={pack} />)}
          </div>
        ) : query.isError ? <QueryError onRetry={() => void query.refetch()} /> : (
          <p className="rounded-2xl border border-box-outline bg-box px-5 py-10 text-center text-sm text-text-gray">
            {t(debouncedSearch || tier ? 'mapPacks.noResults' : 'mapPacks.empty')}
          </p>
        )}
      </SkeletonHandoff>
      <Pagination currentPage={page} totalPages={query.data?.totalPages ?? 0} onPageChange={setPage} />
    </div>
  );
}

import { SlidersHorizontal } from 'lucide-react';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../components/button/Button';
import Card from '../../components/card/Card';
import DemonBannerCard from '../../components/demon-banner-card/DemonBannerCard';
import Pagination from '../../components/pagination/Pagination';
import SearchInput from '../../components/search-input/SearchInput';
import SectionBanner from '../../components/section-banner/SectionBanner';
import SkeletonHandoff from '../../components/skeleton/SkeletonHandoff';
import QueryError from '../../components/query-error/QueryError';
import { useFetchDemons } from '../../hooks/demons/useFetchDemons';
import { useFetchSkillsetTags } from '../../hooks/demons/useFetchSkillsetTags';
import { cn } from '../../utils';
import { DemonRowsSkeleton } from '../PageSkeletons';
import ListTierTabs from './components/ListTierTabs';
import SkillsetFilterDrawer from './components/SkillsetFilterDrawer';
import { useDemonListFilters } from './hooks/useDemonListFilters';

export function DemonList() {
  const { t } = useTranslation();
  const panelId = useId();
  const {
    activeTier,
    currentPage,
    urlSearch,
    selectedTagIds,
    isFilterOpen,
    setIsFilterOpen,
    searchInput,
    handleSearchChange,
    handleClearSearch,
    handleTierChange,
    handleToggleTag,
    handleClearTags,
    handleResetAll,
    handlePageChange,
  } = useDemonListFilters();

  const { data: tags = [], isLoading: isTagsLoading } = useFetchSkillsetTags();
  const { data, isLoading, isPlaceholderData, isError, refetch } = useFetchDemons({
    tier: activeTier,
    name: urlSearch,
    tagIds: selectedTagIds,
    page: currentPage,
  });

  const demons = data?.content ?? [];
  const totalPages = data?.totalPages ?? 1;

  return (
    <div className="bgdl-container py-7 sm:py-10 flex flex-col gap-5 sm:gap-6">
      <SectionBanner title={t('demonList.title')} as="h1" />

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(380px,1.25fr)_1fr_auto] gap-3.5 items-stretch">
        <ListTierTabs activeTier={activeTier} onChange={handleTierChange} panelId={panelId} />

        <SearchInput
          value={searchInput}
          onChange={handleSearchChange}
          onClear={handleClearSearch}
          placeholder={t('demonList.searchPlaceholder')}
          clearAriaLabel={t('demonList.clearSearch')}
        />

        <button
          type="button"
          aria-expanded={isFilterOpen}
          onClick={() => setIsFilterOpen((prev) => !prev)}
          className={cn(
            'h-[56px] px-6 rounded-xl border-2 text-sm font-semibold inline-flex items-center justify-center gap-2.5 transition-colors cursor-pointer whitespace-nowrap',
            isFilterOpen || selectedTagIds.length > 0
              ? 'bg-box-red border-red text-red'
              : 'bg-box border-box-outline text-white hover:border-red/70',
          )}
        >
          <SlidersHorizontal size={17} />
          <span>{t('demonList.filterButton')}</span>
          {selectedTagIds.length > 0 && (
            <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-red text-white text-xs font-bold">
              {selectedTagIds.length}
            </span>
          )}
        </button>
      </div>

      {isFilterOpen && (
        <SkillsetFilterDrawer
          tags={tags}
          selectedTagIds={selectedTagIds}
          isLoading={isTagsLoading}
          onToggleTag={handleToggleTag}
          onClearTags={handleClearTags}
        />
      )}

      <div id={panelId} role="tabpanel" aria-labelledby={`${panelId}-${activeTier}`} tabIndex={0} className="flex flex-col gap-5 sm:gap-6">
        <SkeletonHandoff isLoading={isLoading} fallback={<DemonRowsSkeleton />}>
          {isError ? <QueryError onRetry={() => void refetch()} /> : demons.length === 0 ? (
            <Card
              variant="box"
              className="p-10 sm:p-14 flex flex-col items-center text-center gap-4"
            >
              <p className="text-lg font-semibold text-white">
                {t('demonList.emptyTitle')}
              </p>
              <p className="text-sm text-text-gray max-w-md">
                {t('demonList.emptyDescription')}
              </p>
              {(urlSearch || selectedTagIds.length > 0) && (
                <Button variant="outline" onClick={handleResetAll}>
                  {t('demonList.clearFilters')}
                </Button>
              )}
            </Card>
          ) : (
            <div
              className={cn(
                'flex flex-col gap-4 transition-opacity',
                isPlaceholderData && 'opacity-65',
              )}
              aria-busy={isPlaceholderData}
            >
              {demons.map((demon) => (
                <DemonBannerCard key={demon.id} demon={demon} />
              ))}
            </div>
          )}
        </SkeletonHandoff>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
          className="pt-2"
        />
      </div>
    </div>
  );
}

export default DemonList;

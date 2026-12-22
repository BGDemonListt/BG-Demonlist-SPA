import { LoaderCircle, SlidersHorizontal } from 'lucide-react';
import { useEffect, useId, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../components/button/Button';
import Card from '../../components/card/Card';
import DemonBannerCard from '../../components/demon-banner-card/DemonBannerCard';
import SearchInput from '../../components/search-input/SearchInput';
import SectionBanner from '../../components/section-banner/SectionBanner';
import SkeletonHandoff from '../../components/skeleton/SkeletonHandoff';
import QueryError from '../../components/query-error/QueryError';
import { useFetchInfiniteDemons } from '../../hooks/demons/useFetchDemons';
import { useFetchSkillsetTags } from '../../hooks/demons/useFetchSkillsetTags';
import { cn } from '../../utils';
import { DemonRowsSkeleton } from '../PageSkeletons';
import BackToTopButton from './components/BackToTopButton';
import ListTierTabs from './components/ListTierTabs';
import SkillsetFilterDrawer from './components/SkillsetFilterDrawer';
import { useDemonListFilters } from './hooks/useDemonListFilters';

export function DemonList() {
  const { t } = useTranslation();
  const panelId = useId();
  const tabsRef = useRef<HTMLDivElement>(null);
  const pageEndRef = useRef<HTMLDivElement>(null);
  const {
    activeTier,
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
  } = useDemonListFilters();

  const { data: tags = [], isLoading: isTagsLoading } = useFetchSkillsetTags();
  const {
    data,
    isLoading,
    isLoadingError,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchStatus,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useFetchInfiniteDemons({
    tier: activeTier,
    name: urlSearch,
    tagIds: selectedTagIds,
  });

  const demons = useMemo(() => {
    // Rank edits can move a demon across page boundaries while someone is scrolling.
    const seen = new Set<string>();
    return data?.pages.flatMap(({ content }) => content).filter(({ id }) => {
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    }) ?? [];
  }, [data]);

  useEffect(() => {
    const pageEnd = pageEndRef.current;
    if (!pageEnd || !hasNextPage || fetchStatus !== 'idle' || isFetchNextPageError) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) void fetchNextPage({ cancelRefetch: false });
    }, { rootMargin: '0px 0px 800px 0px' });
    observer.observe(pageEnd);
    return () => observer.disconnect();
  }, [data, fetchNextPage, fetchStatus, hasNextPage, isFetchNextPageError]);

  const activeTabId = `${panelId}-${activeTier}`;

  return (
    <div className="bgdl-container py-7 sm:py-10 flex flex-col gap-5 sm:gap-6">
      <SectionBanner title={t('demonList.title')} as="h1" />

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(380px,1.25fr)_1fr_auto] gap-3.5 items-stretch">
        <ListTierTabs ref={tabsRef} activeTier={activeTier} onChange={handleTierChange} panelId={panelId} />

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

      <div id={panelId} role="tabpanel" aria-labelledby={activeTabId} tabIndex={0} className="flex flex-col gap-5 sm:gap-6">
        <SkeletonHandoff isLoading={isLoading} fallback={<DemonRowsSkeleton />}>
          {isLoadingError ? <QueryError onRetry={() => void refetch()} /> : demons.length === 0 ? (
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
            <div className="flex flex-col gap-4">
              {demons.map((demon) => (
                <DemonBannerCard key={demon.id} demon={demon} />
              ))}
            </div>
          )}
        </SkeletonHandoff>

        {hasNextPage && (
          <div ref={pageEndRef} className="min-h-px [overflow-anchor:none]">
            <div role="status">
              {isFetchingNextPage && (
                <p className="flex items-center justify-center gap-2 py-2 text-sm text-text-gray">
                  <LoaderCircle size={16} className="motion-safe:animate-spin" aria-hidden="true" />
                  {t('demonList.loadingMore')}
                </p>
              )}
            </div>
            {isFetchNextPageError && (
              <QueryError onRetry={() => void fetchNextPage({ cancelRefetch: false })} />
            )}
          </div>
        )}
      </div>

      <BackToTopButton tabsRef={tabsRef} activeTabId={activeTabId} />
    </div>
  );
}

export default DemonList;

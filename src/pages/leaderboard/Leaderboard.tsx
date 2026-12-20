import { useTranslation } from 'react-i18next';
import Button from '../../components/button/Button';
import Card from '../../components/card/Card';
import Pagination from '../../components/pagination/Pagination';
import SearchInput from '../../components/search-input/SearchInput';
import SectionBanner from '../../components/section-banner/SectionBanner';
import SkeletonHandoff from '../../components/skeleton/SkeletonHandoff';
import QueryError from '../../components/query-error/QueryError';
import { PLAYERS_PAGE_SIZE } from '../../constants';
import { useFetchPlayers } from '../../hooks/players/useFetchPlayers';
import { useFetchRegions } from '../../hooks/players/useFetchRegions';
import { cn } from '../../utils';
import { LeaderboardRowsSkeleton } from '../PageSkeletons';
import BulgariaMap from './components/BulgariaMap';
import PlayerRow from './components/PlayerRow';
import RegionDropdown from './components/RegionDropdown';
import { useLeaderboardFilters } from './hooks/useLeaderboardFilters';

export function Leaderboard() {
  const { t } = useTranslation();
  const {
    selectedRegion,
    currentPage,
    urlSearch,
    searchInput,
    handleSearchChange,
    handleClearSearch,
    handleRegionChange,
    handleResetFilters,
    handlePageChange,
  } = useLeaderboardFilters();

  const { data: regions = [] } = useFetchRegions();
  const { data, isLoading, isPlaceholderData, isError, refetch } = useFetchPlayers({
    page: currentPage,
    name: urlSearch,
    region: selectedRegion,
  });

  const players = data?.content ?? [];
  const totalPages = data?.totalPages ?? 1;

  return (
    <div className="bgdl-container py-7 sm:py-10">
      <div className="grid grid-cols-1 xl:grid-cols-[540px_1fr] gap-8 xl:gap-10 items-start">
        <div className="order-1 xl:order-2 xl:sticky xl:top-8 flex items-center justify-center">
          <BulgariaMap
            regions={regions}
            selectedRegion={selectedRegion}
            onSelectRegion={handleRegionChange}
          />
        </div>

        <div className="order-2 xl:order-1 flex flex-col gap-5">
          <SectionBanner title={t('leaderboard.title')} as="h1" />

          <div className="grid grid-cols-1 sm:grid-cols-[1fr_200px] gap-3.5">
            <SearchInput
              value={searchInput}
              onChange={handleSearchChange}
              onClear={handleClearSearch}
              placeholder={t('leaderboard.searchPlaceholder')}
              clearAriaLabel={t('leaderboard.clearSearch')}
            />

            <RegionDropdown
              regions={regions}
              selectedRegion={selectedRegion}
              onChange={handleRegionChange}
            />
          </div>

          <Card variant="box" className="p-4 sm:p-6 flex flex-col gap-5">
            <SkeletonHandoff isLoading={isLoading} fallback={<LeaderboardRowsSkeleton />}>
              {isError ? <QueryError onRetry={() => void refetch()} /> : players.length === 0 ? (
                <div className="py-12 px-4 flex flex-col items-center text-center gap-3.5">
                  <p className="text-base font-semibold text-white">
                    {t('leaderboard.emptyTitle')}
                  </p>
                  <p className="text-sm text-text-gray max-w-sm">
                    {t('leaderboard.emptyDescription')}
                  </p>
                  {(urlSearch || selectedRegion) && (
                    <Button variant="outline" size="sm" onClick={handleResetFilters}>
                      {t('leaderboard.clearFilters')}
                    </Button>
                  )}
                </div>
              ) : (
                <div
                  className={cn(
                    'flex flex-col gap-2.5 transition-opacity',
                    isPlaceholderData && 'opacity-65',
                  )}
                  aria-busy={isPlaceholderData}
                >
                  {players.map((player, index) => {
                    const fallbackRank =
                      (currentPage - 1) * PLAYERS_PAGE_SIZE + index + 1;
                    const displayRank =
                      selectedRegion && !urlSearch
                        ? fallbackRank
                        : (player.position ?? fallbackRank);
                    return (
                      <PlayerRow
                        key={player.id}
                        player={player}
                        displayRank={displayRank}
                      />
                    );
                  })}
                </div>
              )}
            </SkeletonHandoff>

            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          </Card>
        </div>
      </div>
    </div>
  );
}

export default Leaderboard;

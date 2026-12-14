import { Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import Button from '../../components/button/Button';
import Card from '../../components/card/Card';
import Pagination from '../../components/pagination/Pagination';
import SectionBanner from '../../components/section-banner/SectionBanner';
import Skeleton from '../../components/skeleton/Skeleton';
import { PLAYERS_PAGE_SIZE } from '../../constants';
import { useFetchPlayers } from '../../hooks/players/useFetchPlayers';
import { useFetchRegions } from '../../hooks/players/useFetchRegions';
import { BulgarianRegion } from '../../types';
import { cn } from '../../utils';
import BulgariaMap from './components/BulgariaMap';
import PlayerRow from './components/PlayerRow';
import RegionDropdown from './components/RegionDropdown';

const VALID_REGIONS = new Set<string>(Object.values(BulgarianRegion));

function parseRegion(raw: string | null): BulgarianRegion | null {
  if (raw && VALID_REGIONS.has(raw)) {
    return raw as BulgarianRegion;
  }
  return null;
}

function parsePage(raw: string | null): number {
  const parsed = Number(raw);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
}

export function Leaderboard() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();

  const selectedRegion = parseRegion(searchParams.get('region'));
  const currentPage = parsePage(searchParams.get('page'));
  const urlSearch = searchParams.get('search') ?? '';

  const [prevUrlSearch, setPrevUrlSearch] = useState(urlSearch);
  const [searchInput, setSearchInput] = useState(urlSearch);
  const searchDebounceRef = useRef<number | null>(null);

  if (prevUrlSearch !== urlSearch) {
    setPrevUrlSearch(urlSearch);
    setSearchInput(urlSearch);
  }

  useEffect(() => {
    return () => {
      if (searchDebounceRef.current !== null) {
        window.clearTimeout(searchDebounceRef.current);
      }
    };
  }, []);

  const updateSearchInUrl = (value: string) => {
    const trimmed = value.trim();
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (trimmed) {
          next.set('search', trimmed);
        } else {
          next.delete('search');
        }
        next.delete('page');
        return next;
      },
      { replace: true },
    );
  };

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    if (searchDebounceRef.current !== null) {
      window.clearTimeout(searchDebounceRef.current);
    }
    searchDebounceRef.current = window.setTimeout(() => {
      updateSearchInUrl(value);
    }, 250);
  };

  const handleClearSearch = () => {
    if (searchDebounceRef.current !== null) {
      window.clearTimeout(searchDebounceRef.current);
    }
    setSearchInput('');
    updateSearchInUrl('');
  };

  const handleRegionChange = (region: BulgarianRegion | null) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (region) {
        next.set('region', region);
      } else {
        next.delete('region');
      }
      next.delete('page');
      return next;
    });
  };

  const handleResetFilters = () => {
    if (searchDebounceRef.current !== null) {
      window.clearTimeout(searchDebounceRef.current);
    }
    setSearchInput('');
    setSearchParams({});
  };

  const handlePageChange = (page: number) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (page <= 1) {
        next.delete('page');
      } else {
        next.set('page', String(page));
      }
      return next;
    });
  };

  const { data: regions = [] } = useFetchRegions();
  const { data, isLoading, isPlaceholderData } = useFetchPlayers({
    page: currentPage,
    name: urlSearch,
    region: selectedRegion,
  });

  const players = data?.content ?? [];
  const totalPages = data?.totalPages ?? 1;

  return (
    <div className="bgdl-container py-7 sm:py-10">
      {/* Stacked (Map top, List bottom) on <xl; Side-by-side (List left, Map right) on xl+ */}
      <div className="grid grid-cols-1 xl:grid-cols-[540px_1fr] gap-8 xl:gap-10 items-start">
        {/* Interactive Bulgaria Map: top on mobile/tablet, right on desktop */}
        <div className="order-1 xl:order-2 xl:sticky xl:top-8 flex items-center justify-center">
          <BulgariaMap
            regions={regions}
            selectedRegion={selectedRegion}
            onSelectRegion={handleRegionChange}
          />
        </div>

        {/* Leaderboard Column: bottom on mobile/tablet, left on desktop */}
        <div className="order-2 xl:order-1 flex flex-col gap-5">
          <SectionBanner title={t('leaderboard.title')} as="h1" />

          {/* Search + Region Filter Row */}
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_200px] gap-3.5">
            <div className="relative flex items-center h-[56px]">
              <Search
                size={18}
                className="absolute left-4 text-text-gray pointer-events-none"
              />
              <input
                type="text"
                role="searchbox"
                value={searchInput}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder={t('leaderboard.searchPlaceholder')}
                aria-label={t('leaderboard.searchPlaceholder')}
                className="w-full h-full rounded-xl bg-box border-2 border-box-outline pl-11 pr-10 text-sm text-white placeholder:text-text-gray focus:outline-none focus:border-red transition-colors"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label={t('leaderboard.clearSearch')}
                  className="absolute right-3 p-1 text-text-gray hover:text-white transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <RegionDropdown
              regions={regions}
              selectedRegion={selectedRegion}
              onChange={handleRegionChange}
            />
          </div>

          {/* Ranked Players List Card */}
          <Card variant="box" className="p-4 sm:p-6 flex flex-col gap-5">
            {isLoading ? (
              <div className="flex flex-col gap-2.5">
                {Array.from({ length: 8 }).map((_, idx) => (
                  <Skeleton key={idx} className="h-[52px] w-full rounded-xl" />
                ))}
              </div>
            ) : players.length === 0 ? (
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
              >
                {players.map((player, index) => {
                  const displayRank = selectedRegion
                    ? (currentPage - 1) * PLAYERS_PAGE_SIZE + index + 1
                    : (player.position ??
                      (currentPage - 1) * PLAYERS_PAGE_SIZE + index + 1);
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

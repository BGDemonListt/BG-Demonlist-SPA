import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import Button from '../../components/button/Button';
import Card from '../../components/card/Card';
import DemonBannerCard from '../../components/demon-banner-card/DemonBannerCard';
import Pagination from '../../components/pagination/Pagination';
import SectionBanner from '../../components/section-banner/SectionBanner';
import Skeleton from '../../components/skeleton/Skeleton';
import { useFetchDemons } from '../../hooks/demons/useFetchDemons';
import { useFetchSkillsetTags } from '../../hooks/demons/useFetchSkillsetTags';
import { ListTier } from '../../types';
import { cn } from '../../utils';
import ListTierTabs from './components/ListTierTabs';
import SkillsetFilterDrawer from './components/SkillsetFilterDrawer';

const VALID_TIERS = new Set<string>(Object.values(ListTier));

function parseTier(raw: string | null): ListTier {
  if (raw && VALID_TIERS.has(raw)) {
    return raw as ListTier;
  }
  return ListTier.MAIN;
}

function parsePage(raw: string | null): number {
  const parsed = Number(raw);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
}

export function DemonList() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeTier = parseTier(searchParams.get('tier'));
  const currentPage = parsePage(searchParams.get('page'));
  const urlSearch = searchParams.get('search') ?? '';
  const selectedTagIds = useMemo(() => {
    const raw = searchParams.get('tags');
    if (!raw) return [];
    return raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }, [searchParams]);

  const [prevUrlSearch, setPrevUrlSearch] = useState(urlSearch);
  const [searchInput, setSearchInput] = useState(urlSearch);
  const [isFilterOpen, setIsFilterOpen] = useState(selectedTagIds.length > 0);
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

  const { data: tags = [], isLoading: isTagsLoading } = useFetchSkillsetTags();
  const { data, isLoading, isPlaceholderData } = useFetchDemons({
    tier: activeTier,
    name: urlSearch,
    tagIds: selectedTagIds,
    page: currentPage,
  });

  const demons = data?.content ?? [];
  const totalPages = data?.totalPages ?? 1;

  const handleTierChange = (tier: ListTier) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('tier', tier);
      next.delete('page');
      return next;
    });
  };

  const handleToggleTag = (tagId: string) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      const current = prev.get('tags')?.split(',').filter(Boolean) ?? [];
      const updated = current.includes(tagId)
        ? current.filter((id) => id !== tagId)
        : [...current, tagId];

      if (updated.length > 0) {
        next.set('tags', updated.join(','));
      } else {
        next.delete('tags');
      }
      next.delete('page');
      return next;
    });
  };

  const handleClearTags = () => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete('tags');
      next.delete('page');
      return next;
    });
  };

  const handleResetAll = () => {
    if (searchDebounceRef.current !== null) {
      window.clearTimeout(searchDebounceRef.current);
    }
    setSearchInput('');
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete('search');
      next.delete('tags');
      next.delete('page');
      return next;
    });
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
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="bgdl-container py-7 sm:py-10 flex flex-col gap-5 sm:gap-6">
      <SectionBanner title={t('demonList.title')} as="h1" />

      {/* Controls Row: Tier Tabs + Search + Filter Toggle */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(380px,1.25fr)_1fr_auto] gap-3.5 items-stretch">
        <ListTierTabs activeTier={activeTier} onChange={handleTierChange} />

        {/* Search Input */}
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
            placeholder={t('demonList.searchPlaceholder')}
            aria-label={t('demonList.searchPlaceholder')}
            className="w-full h-full rounded-xl bg-box border-2 border-box-outline pl-11 pr-10 text-sm text-white placeholder:text-text-gray focus:outline-none focus:border-red transition-colors"
          />
          {searchInput && (
            <button
              type="button"
              onClick={handleClearSearch}
              aria-label={t('demonList.clearSearch')}
              className="absolute right-3 p-1 text-text-gray hover:text-white transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Filter Drawer Toggle */}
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

      {/* Expandable Skillset Tag Filter Bar */}
      {isFilterOpen && (
        <SkillsetFilterDrawer
          tags={tags}
          selectedTagIds={selectedTagIds}
          isLoading={isTagsLoading}
          onToggleTag={handleToggleTag}
          onClearTags={handleClearTags}
        />
      )}

      {/* Demon Cards List */}
      {isLoading ? (
        <div className="flex flex-col gap-4">
          {Array.from({ length: 5 }).map((_, idx) => (
            <Skeleton key={idx} className="h-[160px] w-full rounded-2xl" />
          ))}
        </div>
      ) : demons.length === 0 ? (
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
        >
          {demons.map((demon) => (
            <DemonBannerCard key={demon.id} demon={demon} />
          ))}
        </div>
      )}

      {/* Pagination */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={handlePageChange}
        className="pt-2"
      />
    </div>
  );
}

export default DemonList;

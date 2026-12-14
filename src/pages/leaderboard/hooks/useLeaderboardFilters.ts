import { useSearchParams } from 'react-router';
import { useDebouncedUrlSearch } from '../../../hooks/useDebouncedUrlSearch';
import { BulgarianRegion } from '../../../types';
import { parsePageParam } from '../../../utils';

const VALID_REGIONS = new Set<string>(Object.values(BulgarianRegion));

function parseRegion(raw: string | null): BulgarianRegion | null {
  if (raw && VALID_REGIONS.has(raw)) {
    return raw as BulgarianRegion;
  }
  return null;
}

export function useLeaderboardFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const selectedRegion = parseRegion(searchParams.get('region'));
  const currentPage = parsePageParam(searchParams.get('page'));
  const urlSearch = searchParams.get('search') ?? '';

  const {
    inputValue: searchInput,
    handleChange: handleSearchChange,
    handleClear: handleClearSearch,
    resetLocal: resetSearchLocal,
  } = useDebouncedUrlSearch({
    urlValue: urlSearch,
    setSearchParams,
  });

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
    resetSearchLocal();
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
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return {
    selectedRegion,
    currentPage,
    urlSearch,
    searchInput,
    handleSearchChange,
    handleClearSearch,
    handleRegionChange,
    handleResetFilters,
    handlePageChange,
  };
}

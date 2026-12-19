import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { useDebouncedUrlSearch } from '../../../hooks/useDebouncedUrlSearch';
import { ListTier } from '../../../types';
import { parsePageParam } from '../../../utils';

const VALID_TIERS = new Set<string>(Object.values(ListTier));

function parseTier(raw: string | null): ListTier {
  if (raw && VALID_TIERS.has(raw)) {
    return raw as ListTier;
  }
  return ListTier.MAIN;
}

export function useDemonListFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const activeTier = parseTier(searchParams.get('tier'));
  const currentPage = parsePageParam(searchParams.get('page'));
  const urlSearch = searchParams.get('search') ?? '';
  const selectedTagIds = useMemo(() => {
    const raw = searchParams.get('tags');
    if (!raw) return [];
    return raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }, [searchParams]);

  const [isFilterOpen, setIsFilterOpen] = useState(selectedTagIds.length > 0);
  const {
    inputValue: searchInput,
    handleChange: handleSearchChange,
    handleClear: handleClearSearch,
    resetLocal: resetSearchLocal,
  } = useDebouncedUrlSearch({
    urlValue: urlSearch,
    setSearchParams,
  });

  const handleTierChange = (tier: ListTier) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('tier', tier);
      next.delete('page');
      return next;
    }, { preventScrollReset: true });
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
    resetSearchLocal();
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

  return {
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
  };
}

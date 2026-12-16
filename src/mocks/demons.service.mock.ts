import { DEMONS_PAGE_SIZE, LIST_TIER_RANGES } from '../constants';
import { DemonSort, ListTier, TagMatch, type IDemonSummary, type IFetchDemonsParams, type IPageResponse } from '../types';
import { demonDetailsToSummary } from '../utils';
import { mockDelay } from './delay';
import { MOCK_DEMONS } from './demons.mock';

export function getTierRange(tier?: ListTier) {
  switch (tier) {
    case ListTier.MAIN:
      return LIST_TIER_RANGES.MAIN;
    case ListTier.EXTENDED:
      return LIST_TIER_RANGES.EXTENDED;
    case ListTier.BEGINNER:
      return LIST_TIER_RANGES.BEGINNER;
    default:
      return null;
  }
}

export async function mockFetchDemons(
  params: IFetchDemonsParams = {},
): Promise<IPageResponse<IDemonSummary>> {
  await mockDelay(180);

  const {
    tier,
    minPosition,
    maxPosition,
    name = '',
    tagIds = [],
    tagMatch = TagMatch.ANY,
    sort = DemonSort.POSITION,
    page = 1,
    size,
    pageSize = DEMONS_PAGE_SIZE,
  } = params;

  const effectiveSize = size ?? pageSize;
  const tierRange = getTierRange(tier);
  const effectiveMin = minPosition ?? tierRange?.min;
  const effectiveMax = maxPosition ?? tierRange?.max;
  const normalizedQuery = name.trim().toLowerCase();

  const filtered = MOCK_DEMONS.filter((demon) => {
    if (effectiveMin !== undefined && demon.position < effectiveMin) {
      return false;
    }
    if (effectiveMax !== undefined && demon.position > effectiveMax) {
      return false;
    }

    if (normalizedQuery) {
      const matchesTitle = demon.levelTitle
        .toLowerCase()
        .includes(normalizedQuery);
      const matchesCreator = demon.creatorName
        .toLowerCase()
        .includes(normalizedQuery);
      if (!matchesTitle && !matchesCreator) {
        return false;
      }
    }

    if (tagIds.length > 0) {
      const demonTagIds = new Set(demon.skillsetTags.map((tag) => tag.id));
      const matched =
        tagMatch === TagMatch.ALL
          ? tagIds.every((id) => demonTagIds.has(id))
          : tagIds.some((id) => demonTagIds.has(id));
      if (!matched) {
        return false;
      }
    }

    return true;
  }).sort((a, b) =>
    sort === DemonSort.NEWEST ? b.levelId - a.levelId : a.position - b.position,
  );

  const safePage = Math.max(1, page);
  const totalElements = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalElements / effectiveSize));
  const start = (safePage - 1) * effectiveSize;
  const content = filtered
    .slice(start, start + effectiveSize)
    .map(demonDetailsToSummary);

  return {
    content,
    page: safePage,
    size: effectiveSize,
    totalElements,
    totalPages,
  };
}

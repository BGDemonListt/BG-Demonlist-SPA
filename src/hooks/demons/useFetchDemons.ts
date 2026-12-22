import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import {
  DEMONS_PAGE_SIZE,
  FEATURE_FLAGS,
  LIST_TIER_RANGES,
} from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockFetchDemons } from '../../mocks';
import {
  DemonSort,
  ListTier,
  TagMatch,
  type IDemonSummary,
  type IFetchDemonsParams,
  type IPageResponse,
} from '../../types';

export const FETCH_DEMONS_QUERY_KEY = 'fetch_demons';

function resolvePositionBounds(params: IFetchDemonsParams): {
  minPosition?: number;
  maxPosition?: number;
} {
  if (params.minPosition !== undefined || params.maxPosition !== undefined) {
    return {
      minPosition: params.minPosition,
      maxPosition: params.maxPosition,
    };
  }

  switch (params.tier) {
    case ListTier.MAIN:
      return {
        minPosition: LIST_TIER_RANGES.MAIN.min,
        maxPosition: LIST_TIER_RANGES.MAIN.max,
      };
    case ListTier.EXTENDED:
      return {
        minPosition: LIST_TIER_RANGES.EXTENDED.min,
        maxPosition: LIST_TIER_RANGES.EXTENDED.max,
      };
    case ListTier.BEGINNER:
      return {
        minPosition: LIST_TIER_RANGES.BEGINNER.min,
      };
    default:
      return {};
  }
}

const fetchDemons = async (
  params: IFetchDemonsParams,
  signal?: AbortSignal,
): Promise<IPageResponse<IDemonSummary>> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockFetchDemons(params);
  }

  const { minPosition, maxPosition } = resolvePositionBounds(params);
  const size = params.size ?? params.pageSize ?? DEMONS_PAGE_SIZE;

  const response = await axiosInstance.get<IPageResponse<IDemonSummary>>(
    '/api/v1/demons',
    {
      signal,
      params: {
        page: params.page ?? 1,
        size,
        name: params.name ?? '',
        tagIds: params.tagIds?.length ? params.tagIds : undefined,
        tagMatch: params.tagMatch ?? TagMatch.ANY,
        sort: params.sort ?? DemonSort.POSITION,
        minPosition,
        maxPosition,
      },
      paramsSerializer: {
        indexes: null,
      },
    },
  );
  return response.data;
};

function demonFiltersKey(params: IFetchDemonsParams) {
  return [
    FETCH_DEMONS_QUERY_KEY,
    params.tier ?? 'all',
    params.minPosition ?? null,
    params.maxPosition ?? null,
    params.name ?? '',
    [...(params.tagIds ?? [])].sort().join(','),
    params.tagMatch ?? TagMatch.ANY,
    params.sort ?? DemonSort.POSITION,
  ] as const;
}

export const useFetchDemons = (params: IFetchDemonsParams = {}) => {
  return useQuery<IPageResponse<IDemonSummary>, Error>({
    queryKey: [
      ...demonFiltersKey(params),
      params.page ?? 1,
      params.size ?? params.pageSize ?? DEMONS_PAGE_SIZE,
    ],
    queryFn: () => fetchDemons(params),
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[1] === (params.tier ?? 'all') ? previous : undefined,
  });
};

export const useFetchInfiniteDemons = (params: Omit<IFetchDemonsParams, 'page'>) => {
  return useInfiniteQuery({
    queryKey: [
      ...demonFiltersKey(params),
      'infinite',
      params.size ?? params.pageSize ?? DEMONS_PAGE_SIZE,
    ],
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) => fetchDemons({ ...params, page: pageParam }, signal),
    getNextPageParam: ({ content, page, totalPages }) =>
      content.length > 0 && page < totalPages ? page + 1 : undefined,
  });
};

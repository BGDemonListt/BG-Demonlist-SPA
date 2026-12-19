import { useQuery } from '@tanstack/react-query';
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
): Promise<IPageResponse<IDemonSummary>> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockFetchDemons(params);
  }

  const { minPosition, maxPosition } = resolvePositionBounds(params);
  const size = params.size ?? params.pageSize ?? DEMONS_PAGE_SIZE;

  const response = await axiosInstance.get<IPageResponse<IDemonSummary>>(
    '/api/v1/demons',
    {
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

export const useFetchDemons = (params: IFetchDemonsParams = {}) => {
  const normalizedTags = [...(params.tagIds ?? [])].sort().join(',');
  const size = params.size ?? params.pageSize ?? DEMONS_PAGE_SIZE;
  const tier = params.tier ?? 'all';

  return useQuery<IPageResponse<IDemonSummary>, Error>({
    queryKey: [
      FETCH_DEMONS_QUERY_KEY,
      tier,
      params.minPosition ?? null,
      params.maxPosition ?? null,
      params.name ?? '',
      normalizedTags,
      params.tagMatch ?? TagMatch.ANY,
      params.sort ?? DemonSort.POSITION,
      params.page ?? 1,
      size,
    ],
    queryFn: () => fetchDemons(params),
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[1] === tier ? previous : undefined,
  });
};

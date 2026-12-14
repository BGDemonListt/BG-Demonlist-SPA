import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockFetchDemons } from '../../mocks';
import type {
  IDemonSummary,
  IFetchDemonsParams,
  IPageResponse,
} from '../../types';

export const FETCH_DEMONS_QUERY_KEY = 'fetch_demons';

const fetchDemons = async (
  params: IFetchDemonsParams,
): Promise<IPageResponse<IDemonSummary>> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockFetchDemons(params);
  }

  const response = await axiosInstance.get<IPageResponse<IDemonSummary>>(
    '/api/v1/demons',
    {
      params: {
        page: params.page ?? 1,
        name: params.name ?? '',
        tagIds: params.tagIds?.length ? params.tagIds : undefined,
        tier: params.tier,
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

  return useQuery<IPageResponse<IDemonSummary>, Error>({
    queryKey: [
      FETCH_DEMONS_QUERY_KEY,
      params.tier ?? 'all',
      params.name ?? '',
      normalizedTags,
      params.page ?? 1,
      params.pageSize ?? null,
    ],
    queryFn: () => fetchDemons(params),
    placeholderData: keepPreviousData,
  });
};

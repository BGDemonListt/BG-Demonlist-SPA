import { useQuery } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { fetchAllPages } from '../../lib/fetchAllPages';
import { mockFetchDemons } from '../../mocks';
import type { IDemonSummary, IPageResponse } from '../../types';

export const FETCH_ALL_DEMONS_QUERY_KEY = 'fetch_all_demons';

async function fetchAllDemons(): Promise<IDemonSummary[]> {
  const demons = await fetchAllPages<IDemonSummary>(async (page) => {
    if (FEATURE_FLAGS.USE_MOCK_API) return mockFetchDemons({ page, size: 100 });
    const response = await axiosInstance.get<IPageResponse<IDemonSummary>>(
      '/api/v1/demons', { params: { page, size: 100 } },
    );
    return response.data;
  });
  return demons.sort((a, b) => a.position - b.position);
}

export const useFetchAllDemons = () => {
  return useQuery<IDemonSummary[], Error>({
    queryKey: [FETCH_ALL_DEMONS_QUERY_KEY],
    queryFn: fetchAllDemons,
    staleTime: 5 * 60 * 1000,
  });
};

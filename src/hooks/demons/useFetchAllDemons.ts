import { useQuery } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockFetchDemons } from '../../mocks';
import type { IDemonSummary, IPageResponse } from '../../types';

export const FETCH_ALL_DEMONS_QUERY_KEY = 'fetch_all_demons';

async function fetchAllDemons(): Promise<IDemonSummary[]> {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    const response = await mockFetchDemons({ page: 1, pageSize: 1000 });
    return response.content;
  }

  const firstPage = await axiosInstance.get<IPageResponse<IDemonSummary>>(
    '/api/v1/demons',
    { params: { page: 1 } },
  );

  const pages: IDemonSummary[][] = [firstPage.data.content];
  const totalPages = Math.max(1, firstPage.data.totalPages);

  if (totalPages > 1) {
    const remaining = await Promise.all(
      Array.from({ length: totalPages - 1 }, (_, idx) =>
        axiosInstance
          .get<IPageResponse<IDemonSummary>>('/api/v1/demons', {
            params: { page: idx + 2 },
          })
          .then((res) => res.data.content),
      ),
    );
    pages.push(...remaining);
  }

  const uniqueById = new Map<string, IDemonSummary>();
  for (const list of pages) {
    for (const demon of list) {
      uniqueById.set(demon.id, demon);
    }
  }

  return Array.from(uniqueById.values()).sort(
    (a, b) => a.position - b.position,
  );
}

export const useFetchAllDemons = () => {
  return useQuery<IDemonSummary[], Error>({
    queryKey: [FETCH_ALL_DEMONS_QUERY_KEY],
    queryFn: fetchAllDemons,
    staleTime: 5 * 60 * 1000,
  });
};

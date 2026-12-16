import { useQuery } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockFetchStats } from '../../mocks';
import type { IStatsResponse } from '../../types';

export const FETCH_STATS_QUERY_KEY = 'fetch_stats';

const fetchStats = async (): Promise<IStatsResponse> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockFetchStats();
  }

  const response = await axiosInstance.get<IStatsResponse>('/api/v1/stats');
  return response.data;
};

export const useFetchStats = () => {
  return useQuery<IStatsResponse, Error>({
    queryKey: [FETCH_STATS_QUERY_KEY],
    queryFn: fetchStats,
    staleTime: 2 * 60 * 1000,
  });
};

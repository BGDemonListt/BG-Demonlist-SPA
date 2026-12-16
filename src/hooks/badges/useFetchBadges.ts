import { useQuery } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockFetchBadges } from '../../mocks';
import type { IBadge } from '../../types';

export const FETCH_BADGES_QUERY_KEY = 'fetch_badges';

const fetchBadges = async (): Promise<IBadge[]> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockFetchBadges();
  }

  const response = await axiosInstance.get<IBadge[]>('/api/v1/badges');
  return response.data;
};

export const useFetchBadges = () => {
  return useQuery<IBadge[], Error>({
    queryKey: [FETCH_BADGES_QUERY_KEY],
    queryFn: fetchBadges,
    staleTime: 10 * 60 * 1000,
  });
};

import { useQuery } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockFetchGuidelines } from '../../mocks/guidelines.mock';
import type { IGuidelines } from '../../types';

export const FETCH_GUIDELINES_QUERY_KEY = 'fetch_guidelines';

export const useFetchGuidelines = () =>
  useQuery<IGuidelines, Error>({
    queryKey: [FETCH_GUIDELINES_QUERY_KEY],
    staleTime: Infinity,
    gcTime: Infinity,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: false,
    retryOnMount: false,
    queryFn: async () => {
      if (FEATURE_FLAGS.USE_MOCK_API) return mockFetchGuidelines();
      const response = await axiosInstance.get<IGuidelines>('/api/v1/guidelines');
      return response.data;
    },
  });

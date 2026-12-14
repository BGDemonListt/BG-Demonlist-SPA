import { useQuery } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockFetchRegions } from '../../mocks';
import type { IRegion } from '../../types';

export const FETCH_REGIONS_QUERY_KEY = 'fetch_regions';

const fetchRegions = async (): Promise<IRegion[]> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockFetchRegions();
  }

  const response = await axiosInstance.get<IRegion[]>('/api/v1/players/regions');
  return response.data;
};

export const useFetchRegions = () => {
  return useQuery<IRegion[], Error>({
    queryKey: [FETCH_REGIONS_QUERY_KEY],
    queryFn: fetchRegions,
    staleTime: 30 * 60 * 1000,
  });
};

import { useQuery } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockFetchPlayerDetails } from '../../mocks';
import type { IPlayerDetails } from '../../types';

export const FETCH_PLAYER_DETAILS_QUERY_KEY = 'fetch_player_details';

const fetchPlayerDetails = async (id: string): Promise<IPlayerDetails> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockFetchPlayerDetails(id);
  }

  const response = await axiosInstance.get<IPlayerDetails>(
    `/api/v1/players/${id}`,
  );
  return response.data;
};

export const useFetchPlayerDetails = (id?: string) => {
  return useQuery<IPlayerDetails, Error>({
    queryKey: [FETCH_PLAYER_DETAILS_QUERY_KEY, id],
    queryFn: () => fetchPlayerDetails(id!),
    enabled: Boolean(id),
  });
};

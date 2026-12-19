import { useQuery } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockFetchMyPlayerClaims } from '../../mocks';
import type { IMyPlayerClaimState } from '../../types';

export const FETCH_MY_PLAYER_CLAIMS_QUERY_KEY = 'fetch_my_player_claims';

const fetchMyPlayerClaims = async (
  userId?: string,
): Promise<IMyPlayerClaimState> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockFetchMyPlayerClaims(userId);
  }

  const response = await axiosInstance.get<IMyPlayerClaimState>(
    '/api/v1/player-claims/me',
  );
  return response.data;
};

export const useFetchMyPlayerClaims = (userId?: string, enabled = true) => {
  return useQuery<IMyPlayerClaimState, Error>({
    queryKey: [FETCH_MY_PLAYER_CLAIMS_QUERY_KEY, userId ?? 'me'],
    queryFn: () => fetchMyPlayerClaims(userId),
    enabled,
    refetchOnWindowFocus: 'always',
  });
};

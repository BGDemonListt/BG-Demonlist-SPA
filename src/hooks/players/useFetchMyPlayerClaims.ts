import { useQuery } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockFetchMyPlayerClaims } from '../../mocks';
import type { IPlayerClaimRequest } from '../../types';

export const FETCH_MY_PLAYER_CLAIMS_QUERY_KEY = 'fetch_my_player_claims';

const fetchMyPlayerClaims = async (
  userId?: string,
): Promise<IPlayerClaimRequest[]> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockFetchMyPlayerClaims(userId);
  }

  // Planned backend endpoint (see backend_gaps.md P1-4)
  const response = await axiosInstance.get<IPlayerClaimRequest[]>(
    '/api/v1/player-claims/me',
  );
  return response.data;
};

export const useFetchMyPlayerClaims = (userId?: string, enabled = true) => {
  return useQuery<IPlayerClaimRequest[], Error>({
    queryKey: [FETCH_MY_PLAYER_CLAIMS_QUERY_KEY, userId ?? 'me'],
    queryFn: () => fetchMyPlayerClaims(userId),
    enabled,
  });
};

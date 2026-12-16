import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockCreatePlayerClaim } from '../../mocks';
import type { IPlayerClaimRequest } from '../../types';
import { FETCH_ME_QUERY_KEY } from '../auth/useFetchMe';
import { FETCH_MY_PLAYER_CLAIMS_QUERY_KEY } from './useFetchMyPlayerClaims';
import { FETCH_CLAIMABLE_PLAYERS_QUERY_KEY } from './useFetchClaimablePlayers';

const createPlayerClaimRequest = async (
  playerId: string,
): Promise<IPlayerClaimRequest> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockCreatePlayerClaim(playerId);
  }

  const response = await axiosInstance.post<IPlayerClaimRequest>(
    '/api/v1/player-claims',
    { playerId },
  );
  return response.data;
};

export const useCreatePlayerClaim = () => {
  const queryClient = useQueryClient();

  return useMutation<IPlayerClaimRequest, Error, string>({
    mutationFn: createPlayerClaimRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [FETCH_MY_PLAYER_CLAIMS_QUERY_KEY],
      });
      queryClient.invalidateQueries({ queryKey: [FETCH_ME_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [FETCH_CLAIMABLE_PLAYERS_QUERY_KEY] });
    },
  });
};

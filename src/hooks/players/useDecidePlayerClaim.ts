import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockDecidePlayerClaim } from '../../mocks';
import type { IPlayerClaimRequest, PlayerClaimStatus } from '../../types';
import { FETCH_ME_QUERY_KEY } from '../auth/useFetchMe';
import { FETCH_ADMIN_USERS_QUERY_KEY } from '../users/useFetchAdminUsers';
import { FETCH_ADMIN_CLAIMS_QUERY_KEY } from './useFetchAdminClaims';
import { FETCH_ALL_PLAYERS_QUERY_KEY } from './useFetchAllPlayers';
import { FETCH_CLAIMABLE_PLAYERS_QUERY_KEY } from './useFetchClaimablePlayers';
import { FETCH_MY_PLAYER_CLAIMS_QUERY_KEY } from './useFetchMyPlayerClaims';
import { FETCH_PLAYER_DETAILS_QUERY_KEY } from './useFetchPlayerDetails';
import { FETCH_PLAYER_LOOKUP_QUERY_KEY } from './useFetchPlayerLookup';
import { FETCH_PLAYERS_QUERY_KEY } from './useFetchPlayers';

export interface IDecidePlayerClaimVariables {
  id: string;
  status: typeof PlayerClaimStatus.ACCEPTED | typeof PlayerClaimStatus.REJECTED;
}

const decidePlayerClaimRequest = async ({
  id,
  status,
}: IDecidePlayerClaimVariables): Promise<IPlayerClaimRequest> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockDecidePlayerClaim(id, status);
  }

  const response = await axiosInstance.put<IPlayerClaimRequest>(
    `/api/v1/player-claims/${id}`,
    { status },
  );
  return response.data;
};

export const useDecidePlayerClaim = () => {
  const queryClient = useQueryClient();

  return useMutation<IPlayerClaimRequest, Error, IDecidePlayerClaimVariables>({
    mutationFn: decidePlayerClaimRequest,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [FETCH_ADMIN_CLAIMS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_MY_PLAYER_CLAIMS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_CLAIMABLE_PLAYERS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_PLAYER_LOOKUP_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_ADMIN_USERS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_PLAYERS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_ALL_PLAYERS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_PLAYER_DETAILS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_ME_QUERY_KEY] });
    },
  });
};

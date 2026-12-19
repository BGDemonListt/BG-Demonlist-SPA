import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockAssignPlayerToUser } from '../../mocks';
import { FETCH_ME_QUERY_KEY } from '../auth/useFetchMe';
import { FETCH_CLAIMABLE_PLAYERS_QUERY_KEY } from '../players/useFetchClaimablePlayers';
import { FETCH_MY_PLAYER_CLAIMS_QUERY_KEY } from '../players/useFetchMyPlayerClaims';
import { FETCH_PLAYER_LOOKUP_QUERY_KEY } from '../players/useFetchPlayerLookup';
import { FETCH_ADMIN_USERS_QUERY_KEY } from './useFetchAdminUsers';

export interface IAssignPlayerVariables {
  userId: string;
  playerId: string;
}

const assignPlayerRequest = async ({
  userId,
  playerId,
}: IAssignPlayerVariables): Promise<void> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockAssignPlayerToUser(userId, playerId);
  }

  await axiosInstance.put(`/api/v1/users/${userId}/player/${playerId}`);
};

export const useAssignPlayerToUser = () => {
  const queryClient = useQueryClient();

  return useMutation<void, Error, IAssignPlayerVariables>({
    mutationFn: assignPlayerRequest,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [FETCH_ADMIN_USERS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_PLAYER_LOOKUP_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_CLAIMABLE_PLAYERS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_MY_PLAYER_CLAIMS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_ME_QUERY_KEY] });
    },
  });
};

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockUnlinkPlayerFromUser } from '../../mocks';
import { FETCH_ME_QUERY_KEY } from '../auth/useFetchMe';
import { FETCH_CLAIMABLE_PLAYERS_QUERY_KEY } from '../players/useFetchClaimablePlayers';
import { FETCH_MY_PLAYER_CLAIMS_QUERY_KEY } from '../players/useFetchMyPlayerClaims';
import { FETCH_PLAYER_LOOKUP_QUERY_KEY } from '../players/useFetchPlayerLookup';
import { FETCH_ADMIN_USERS_QUERY_KEY } from './useFetchAdminUsers';

const unlinkPlayerRequest = async (userId: string): Promise<void> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockUnlinkPlayerFromUser(userId);
  }

  await axiosInstance.delete(`/api/v1/users/${userId}/player`);
};

export const useUnlinkPlayerFromUser = () => {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: unlinkPlayerRequest,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [FETCH_ADMIN_USERS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_PLAYER_LOOKUP_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_CLAIMABLE_PLAYERS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_MY_PLAYER_CLAIMS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_ME_QUERY_KEY] });
    },
  });
};

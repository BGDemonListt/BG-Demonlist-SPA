import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockUnlinkMyPlayer } from '../../mocks';
import { FETCH_ME_QUERY_KEY } from '../auth/useFetchMe';
import { FETCH_CLAIMABLE_PLAYERS_QUERY_KEY } from '../players/useFetchClaimablePlayers';
import { FETCH_PLAYER_LOOKUP_QUERY_KEY } from '../players/useFetchPlayerLookup';
import { FETCH_ADMIN_USERS_QUERY_KEY } from './useFetchAdminUsers';

const unlinkMyPlayerRequest = async (): Promise<void> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockUnlinkMyPlayer();
  }

  await axiosInstance.delete('/api/v1/users/me/player');
};

export const useUnlinkMyPlayer = () => {
  const queryClient = useQueryClient();

  return useMutation<void, Error, void>({
    mutationFn: unlinkMyPlayerRequest,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [FETCH_ME_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_CLAIMABLE_PLAYERS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_PLAYER_LOOKUP_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_ADMIN_USERS_QUERY_KEY] });
    },
  });
};

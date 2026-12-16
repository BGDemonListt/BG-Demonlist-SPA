import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockAwardBadgeToPlayer } from '../../mocks';
import { FETCH_DEMON_RECORDS_QUERY_KEY } from '../demons/useFetchDemonRecords';
import { FETCH_ALL_PLAYERS_QUERY_KEY } from '../players/useFetchAllPlayers';
import { FETCH_PLAYER_DETAILS_QUERY_KEY } from '../players/useFetchPlayerDetails';
import { FETCH_PLAYERS_QUERY_KEY } from '../players/useFetchPlayers';

export interface IBadgePlayerVariables {
  badgeId: string;
  playerId: string;
}

const awardBadge = async ({ badgeId, playerId }: IBadgePlayerVariables): Promise<void> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockAwardBadgeToPlayer(badgeId, playerId);
  }
  await axiosInstance.put(`/api/v1/badges/${badgeId}/players/${playerId}`);
};

export const useAwardBadge = () => {
  const queryClient = useQueryClient();

  return useMutation<void, Error, IBadgePlayerVariables>({
    mutationFn: awardBadge,
    onSuccess: (_, { playerId }) => {
      void queryClient.invalidateQueries({ queryKey: [FETCH_PLAYERS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_ALL_PLAYERS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_DEMON_RECORDS_QUERY_KEY] });
      void queryClient.invalidateQueries({
        queryKey: [FETCH_PLAYER_DETAILS_QUERY_KEY, playerId],
      });
    },
  });
};

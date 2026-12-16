import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockCreateUnownedPlayer } from '../../mocks';
import type { IPlayerCreateRequest, IPlayerSummary } from '../../types';
import { FETCH_STATS_QUERY_KEY } from '../stats/useFetchStats';
import { FETCH_ALL_PLAYERS_QUERY_KEY } from './useFetchAllPlayers';
import { FETCH_CLAIMABLE_PLAYERS_QUERY_KEY } from './useFetchClaimablePlayers';
import { FETCH_PLAYER_LOOKUP_QUERY_KEY } from './useFetchPlayerLookup';
import { FETCH_PLAYERS_QUERY_KEY } from './useFetchPlayers';

const createPlayerRequest = async (
  payload: IPlayerCreateRequest,
): Promise<IPlayerSummary> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockCreateUnownedPlayer(payload);
  }

  const response = await axiosInstance.post<IPlayerSummary>(
    '/api/v1/players',
    payload,
  );
  return response.data;
};

export const useCreatePlayer = () => {
  const queryClient = useQueryClient();

  return useMutation<IPlayerSummary, Error, IPlayerCreateRequest>({
    mutationFn: createPlayerRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [FETCH_PLAYERS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [FETCH_ALL_PLAYERS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [FETCH_CLAIMABLE_PLAYERS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [FETCH_PLAYER_LOOKUP_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [FETCH_STATS_QUERY_KEY] });
    },
  });
};

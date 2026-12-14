import { useQuery } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockFetchUnownedPlayers } from '../../mocks';
import type { IPlayerSummary } from '../../types';

export const FETCH_UNOWNED_PLAYERS_QUERY_KEY = 'fetch_unowned_players';

const fetchUnownedPlayers = async (): Promise<IPlayerSummary[]> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockFetchUnownedPlayers();
  }

  // Planned backend endpoint (see backend_gaps.md P1-4)
  const response = await axiosInstance.get<IPlayerSummary[]>(
    '/api/v1/players/unowned',
  );
  return response.data;
};

export const useFetchUnownedPlayers = (enabled = true) => {
  return useQuery<IPlayerSummary[], Error>({
    queryKey: [FETCH_UNOWNED_PLAYERS_QUERY_KEY],
    queryFn: fetchUnownedPlayers,
    enabled,
  });
};

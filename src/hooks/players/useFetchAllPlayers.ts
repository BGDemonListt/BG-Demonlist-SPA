import { useQuery } from '@tanstack/react-query';
import { FEATURE_FLAGS, PLAYERS_PAGE_SIZE } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { fetchAllPages } from '../../lib/fetchAllPages';
import { mockFetchPlayers } from '../../mocks';
import type { IPageResponse, IPlayerSummary } from '../../types';

export const FETCH_ALL_PLAYERS_QUERY_KEY = 'fetch_all_players';

async function fetchAllPlayers(): Promise<IPlayerSummary[]> {
  const players = await fetchAllPages<IPlayerSummary>(async (page) => {
    if (FEATURE_FLAGS.USE_MOCK_API) return mockFetchPlayers({ page, pageSize: PLAYERS_PAGE_SIZE });
    const response = await axiosInstance.get<IPageResponse<IPlayerSummary>>(
      '/api/v1/players', { params: { page } },
    );
    return response.data;
  });
  return players.sort((a, b) => {
    const posA = a.position ?? Number.MAX_SAFE_INTEGER;
    const posB = b.position ?? Number.MAX_SAFE_INTEGER;
    if (posA !== posB) return posA - posB;
    return b.points - a.points;
  });
}

export const useFetchAllPlayers = () => {
  return useQuery<IPlayerSummary[], Error>({
    queryKey: [FETCH_ALL_PLAYERS_QUERY_KEY],
    queryFn: fetchAllPlayers,
    staleTime: 5 * 60 * 1000,
  });
};

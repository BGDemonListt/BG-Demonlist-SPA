import { useQuery } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockFetchPlayers } from '../../mocks';
import type { IPageResponse, IPlayerSummary } from '../../types';

export const FETCH_ALL_PLAYERS_QUERY_KEY = 'fetch_all_players';

async function fetchAllPlayers(): Promise<IPlayerSummary[]> {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    const response = await mockFetchPlayers({ page: 1, pageSize: 1000 });
    return response.content;
  }

  const firstPage = await axiosInstance.get<IPageResponse<IPlayerSummary>>(
    '/api/v1/players',
    { params: { page: 1 } },
  );

  const pages: IPlayerSummary[][] = [firstPage.data.content];
  const totalPages = Math.max(1, firstPage.data.totalPages);

  if (totalPages > 1) {
    const remaining = await Promise.all(
      Array.from({ length: totalPages - 1 }, (_, idx) =>
        axiosInstance
          .get<IPageResponse<IPlayerSummary>>('/api/v1/players', {
            params: { page: idx + 2 },
          })
          .then((res) => res.data.content),
      ),
    );
    pages.push(...remaining);
  }

  const uniqueById = new Map<string, IPlayerSummary>();
  for (const list of pages) {
    for (const player of list) {
      uniqueById.set(player.id, player);
    }
  }

  return Array.from(uniqueById.values()).sort((a, b) => {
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

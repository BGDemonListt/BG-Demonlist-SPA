import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockFetchPlayers } from '../../mocks';
import type {
  IFetchPlayersParams,
  IPageResponse,
  IPlayerSummary,
} from '../../types';

export const FETCH_PLAYERS_QUERY_KEY = 'fetch_players';

const fetchPlayers = async (
  params: IFetchPlayersParams,
): Promise<IPageResponse<IPlayerSummary>> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockFetchPlayers(params);
  }

  const response = await axiosInstance.get<IPageResponse<IPlayerSummary>>(
    '/api/v1/players',
    {
      params: {
        page: params.page ?? 1,
        name: params.name ?? '',
        region: params.region ?? undefined,
      },
    },
  );
  return response.data;
};

export const useFetchPlayers = (params: IFetchPlayersParams = {}) => {
  return useQuery<IPageResponse<IPlayerSummary>, Error>({
    queryKey: [
      FETCH_PLAYERS_QUERY_KEY,
      params.page ?? 1,
      params.name ?? '',
      params.region ?? 'ALL',
      params.pageSize ?? null,
    ],
    queryFn: () => fetchPlayers(params),
    placeholderData: keepPreviousData,
  });
};

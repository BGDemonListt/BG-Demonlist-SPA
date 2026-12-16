import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockFetchClaimablePlayers } from '../../mocks';
import type {
  IFetchClaimablePlayersParams,
  IPageResponse,
  IPlayerLookup,
} from '../../types';

export const FETCH_CLAIMABLE_PLAYERS_QUERY_KEY = 'fetch_claimable_players';

const fetchClaimablePlayers = async (
  params: IFetchClaimablePlayersParams,
): Promise<IPageResponse<IPlayerLookup>> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockFetchClaimablePlayers(params);
  }

  const response = await axiosInstance.get<IPageResponse<IPlayerLookup>>(
    '/api/v1/players/claimable',
    {
      params: {
        name: params.name ?? '',
        page: params.page ?? 1,
        size: params.size ?? 20,
      },
    },
  );
  return response.data;
};

export const useFetchClaimablePlayers = (
  params: IFetchClaimablePlayersParams = {},
  enabled = true,
) => {
  return useQuery<IPageResponse<IPlayerLookup>, Error>({
    queryKey: [
      FETCH_CLAIMABLE_PLAYERS_QUERY_KEY,
      params.name ?? '',
      params.page ?? 1,
      params.size ?? 20,
    ],
    queryFn: () => fetchClaimablePlayers(params),
    enabled,
    placeholderData: keepPreviousData,
  });
};

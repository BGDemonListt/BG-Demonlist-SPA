import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockFetchPlayerLookup } from '../../mocks';
import type { IPageResponse, IPlayerLookup } from '../../types';

export const FETCH_PLAYER_LOOKUP_QUERY_KEY = 'fetch_player_lookup';

export interface IFetchPlayerLookupParams {
  name?: string;
  unownedOnly?: boolean;
  page?: number;
  size?: number;
}

const fetchPlayerLookup = async (
  params: IFetchPlayerLookupParams,
): Promise<IPageResponse<IPlayerLookup>> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockFetchPlayerLookup(params);
  }

  const response = await axiosInstance.get<IPageResponse<IPlayerLookup>>(
    '/api/v1/players/all',
    {
      params: {
        name: params.name ?? '',
        unownedOnly: params.unownedOnly ?? false,
        page: params.page ?? 1,
        size: params.size ?? 20,
      },
    },
  );
  return response.data;
};

export const useFetchPlayerLookup = (
  params: IFetchPlayerLookupParams = {},
  enabled = true,
) => {
  return useQuery<IPageResponse<IPlayerLookup>, Error>({
    queryKey: [
      FETCH_PLAYER_LOOKUP_QUERY_KEY,
      params.name ?? '',
      Boolean(params.unownedOnly),
      params.page ?? 1,
      params.size ?? 20,
    ],
    queryFn: () => fetchPlayerLookup(params),
    placeholderData: keepPreviousData,
    enabled,
  });
};

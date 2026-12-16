import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockFetchMyPlayerClaims } from '../../mocks';
import type {
  IFetchMyClaimsParams,
  IPageResponse,
  IPlayerClaimRequest,
} from '../../types';

export const FETCH_MY_PLAYER_CLAIMS_QUERY_KEY = 'fetch_my_player_claims';

const fetchMyPlayerClaims = async (
  userId?: string,
  params: IFetchMyClaimsParams = {},
): Promise<IPageResponse<IPlayerClaimRequest>> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockFetchMyPlayerClaims(userId, params);
  }

  const response = await axiosInstance.get<IPageResponse<IPlayerClaimRequest>>(
    '/api/v1/player-claims/me',
    {
      params: {
        status: params.status,
        page: params.page ?? 1,
        size: params.size ?? 20,
      },
    },
  );
  return response.data;
};

export const useFetchMyPlayerClaims = (
  userId?: string,
  params: IFetchMyClaimsParams = {},
  enabled = true,
) => {
  return useQuery<IPageResponse<IPlayerClaimRequest>, Error>({
    queryKey: [
      FETCH_MY_PLAYER_CLAIMS_QUERY_KEY,
      userId ?? 'me',
      params.status ?? 'ALL',
      params.page ?? 1,
      params.size ?? 20,
    ],
    queryFn: () => fetchMyPlayerClaims(userId, params),
    enabled,
    refetchOnWindowFocus: 'always',
    placeholderData: keepPreviousData,
  });
};

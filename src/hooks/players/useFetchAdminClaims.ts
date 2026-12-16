import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockFetchAdminClaims } from '../../mocks';
import type {
  IPageResponse,
  IPlayerClaimRequest,
  PlayerClaimStatus,
} from '../../types';

export const FETCH_ADMIN_CLAIMS_QUERY_KEY = 'fetch_admin_claims';

export interface IFetchAdminClaimsParams {
  status?: PlayerClaimStatus | null;
  search?: string;
  page?: number;
  size?: number;
}

const fetchAdminClaims = async (
  params: IFetchAdminClaimsParams,
): Promise<IPageResponse<IPlayerClaimRequest>> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockFetchAdminClaims(params);
  }

  const response = await axiosInstance.get<IPageResponse<IPlayerClaimRequest>>(
    '/api/v1/player-claims',
    {
      params: {
        status: params.status ?? undefined,
        search: params.search ?? '',
        page: params.page ?? 1,
        size: params.size ?? 20,
      },
    },
  );
  return response.data;
};

export const useFetchAdminClaims = (params: IFetchAdminClaimsParams = {}) => {
  return useQuery<IPageResponse<IPlayerClaimRequest>, Error>({
    queryKey: [
      FETCH_ADMIN_CLAIMS_QUERY_KEY,
      params.status ?? 'ALL',
      params.search ?? '',
      params.page ?? 1,
      params.size ?? 20,
    ],
    queryFn: () => fetchAdminClaims(params),
    placeholderData: keepPreviousData,
  });
};

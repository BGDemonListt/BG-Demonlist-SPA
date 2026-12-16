import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockFetchAdminUsers } from '../../mocks';
import type { IAdminUser, IPageResponse, Role } from '../../types';

export const FETCH_ADMIN_USERS_QUERY_KEY = 'fetch_admin_users';

export interface IFetchAdminUsersParams {
  search?: string;
  role?: Role | null;
  enabled?: boolean | null;
  page?: number;
  size?: number;
}

const fetchAdminUsers = async (
  params: IFetchAdminUsersParams,
): Promise<IPageResponse<IAdminUser>> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockFetchAdminUsers(params);
  }

  const response = await axiosInstance.get<IPageResponse<IAdminUser>>(
    '/api/v1/users/all',
    {
      params: {
        search: params.search ?? '',
        role: params.role ?? undefined,
        enabled: params.enabled ?? undefined,
        page: params.page ?? 1,
        size: params.size ?? 20,
      },
    },
  );
  return response.data;
};

export const useFetchAdminUsers = (params: IFetchAdminUsersParams = {}) => {
  return useQuery<IPageResponse<IAdminUser>, Error>({
    queryKey: [
      FETCH_ADMIN_USERS_QUERY_KEY,
      params.search ?? '',
      params.role ?? 'ALL',
      params.enabled ?? 'ALL',
      params.page ?? 1,
      params.size ?? 20,
    ],
    queryFn: () => fetchAdminUsers(params),
    placeholderData: keepPreviousData,
  });
};

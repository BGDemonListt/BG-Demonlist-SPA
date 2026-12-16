import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockUpdateAdminUser } from '../../mocks';
import type { IAdminUser } from '../../types';
import { FETCH_ME_QUERY_KEY } from '../auth/useFetchMe';
import { FETCH_ADMIN_USERS_QUERY_KEY } from './useFetchAdminUsers';

const updateAdminUserRequest = async (
  user: IAdminUser,
): Promise<IAdminUser> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockUpdateAdminUser(user.id, user);
  }

  const response = await axiosInstance.put<IAdminUser>(
    `/api/v1/users/${user.id}`,
    user,
  );
  return response.data;
};

export const useUpdateAdminUser = () => {
  const queryClient = useQueryClient();

  return useMutation<IAdminUser, Error, IAdminUser>({
    mutationFn: updateAdminUserRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [FETCH_ADMIN_USERS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [FETCH_ME_QUERY_KEY] });
    },
  });
};

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockUpdateUserRole } from '../../mocks';
import type { Role } from '../../types';
import { FETCH_ADMIN_USERS_QUERY_KEY } from './useFetchAdminUsers';

interface UserRoleUpdate {
  userId: string;
  role: typeof Role.USER | typeof Role.ADMIN;
}

async function updateUserRole({ userId, role }: UserRoleUpdate): Promise<void> {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockUpdateUserRole(userId, role);
  }

  await axiosInstance.patch(`/api/v1/users/${userId}/role`, { role });
}

export function useUpdateUserRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateUserRole,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [FETCH_ADMIN_USERS_QUERY_KEY] }),
  });
}

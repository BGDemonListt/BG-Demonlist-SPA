import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockChangePassword } from '../../mocks';
import type { IChangePasswordRequest } from '../../types';
import { clearSession } from '../../lib/session';

const changePasswordRequest = async (
  data: IChangePasswordRequest,
): Promise<void> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    await mockChangePassword(data);
    return;
  }

  await axiosInstance.post('/api/v1/auth/change-password', data);
};

export const useChangePassword = () => {
  const queryClient = useQueryClient();

  return useMutation<void, Error, IChangePasswordRequest>({
    mutationFn: changePasswordRequest,
    onSuccess: () => {
      clearSession(queryClient);
    },
  });
};

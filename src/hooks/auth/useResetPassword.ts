import { useMutation } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockResetPassword } from '../../mocks';

export interface IResetPasswordData {
  token: string;
  newPassword: string;
}

const resetPasswordRequest = async (
  data: IResetPasswordData,
): Promise<string> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockResetPassword(data.token, data.newPassword);
  }

  const response = await axiosInstance.post<string>(
    '/api/v1/auth/password-reset',
    null,
    { params: { token: data.token, newPassword: data.newPassword } },
  );
  return response.data;
};

export const useResetPassword = () => {
  return useMutation<string, Error, IResetPasswordData>({
    mutationFn: resetPasswordRequest,
  });
};

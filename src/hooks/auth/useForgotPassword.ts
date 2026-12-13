import { useMutation } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockForgotPassword } from '../../mocks';

const forgotPasswordRequest = async (email: string): Promise<string> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockForgotPassword(email);
  }

  const response = await axiosInstance.post<string>(
    '/api/v1/auth/forgot-password',
    null,
    { params: { email } },
  );
  return response.data;
};

export const useForgotPassword = () => {
  return useMutation<string, Error, string>({
    mutationFn: forgotPasswordRequest,
  });
};

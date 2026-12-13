import { useMutation } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockRegister } from '../../mocks';
import type { IAuthenticationResponse, IRegisterRequest } from '../../types';

const registerRequest = async (
  data: IRegisterRequest,
): Promise<IAuthenticationResponse> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockRegister(data);
  }

  const response = await axiosInstance.post<IAuthenticationResponse>(
    '/api/v1/auth/register',
    data,
  );
  return response.data;
};

export const useRegister = () => {
  return useMutation<IAuthenticationResponse, Error, IRegisterRequest>({
    mutationFn: registerRequest,
  });
};

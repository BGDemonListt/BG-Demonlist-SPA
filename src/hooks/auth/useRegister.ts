import { useMutation } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockRegister } from '../../mocks';
import type { IRegisterRequest, IRegistrationResponse } from '../../types';

const registerRequest = async (
  data: IRegisterRequest,
): Promise<IRegistrationResponse> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockRegister(data);
  }

  const response = await axiosInstance.post<IRegistrationResponse>(
    '/api/v1/auth/register',
    data,
  );
  return response.status === 204 ? { confirmationRequired: true } : response.data;
};

export const useRegister = () => {
  return useMutation<IRegistrationResponse, Error, IRegisterRequest>({
    mutationFn: registerRequest,
  });
};

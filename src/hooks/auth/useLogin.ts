import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockLogin } from '../../mocks';
import type { IAuthenticationResponse, ILoginRequest } from '../../types';
import { FETCH_ME_QUERY_KEY } from './useFetchMe';

const loginRequest = async (
  data: ILoginRequest,
): Promise<IAuthenticationResponse> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockLogin(data);
  }

  const response = await axiosInstance.post<IAuthenticationResponse>(
    '/api/v1/auth/authenticate',
    data,
  );
  return response.data;
};

export const useLogin = () => {
  const queryClient = useQueryClient();

  return useMutation<IAuthenticationResponse, Error, ILoginRequest>({
    mutationFn: loginRequest,
    onSuccess: (session) => {
      queryClient.setQueryData([FETCH_ME_QUERY_KEY], session);
    },
  });
};

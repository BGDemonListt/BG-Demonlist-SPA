import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockAuthenticateGoogle } from '../../mocks';
import type { IAuthenticationResponse } from '../../types';
import { FETCH_ME_QUERY_KEY } from './useFetchMe';

const authenticateGoogle = async (
  code: string,
): Promise<IAuthenticationResponse> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockAuthenticateGoogle(code);
  }

  const response = await axiosInstance.get<IAuthenticationResponse>(
    '/api/v1/oauth2/authenticate/google',
    { params: { code } },
  );
  return response.data;
};

export const useAuthenticateGoogle = () => {
  const queryClient = useQueryClient();

  return useMutation<IAuthenticationResponse, Error, string>({
    mutationFn: authenticateGoogle,
    onSuccess: (session) => {
      queryClient.setQueryData([FETCH_ME_QUERY_KEY], session);
    },
  });
};

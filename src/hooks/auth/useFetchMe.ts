import { useQuery } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockFetchMe } from '../../mocks';
import type { IAuthenticationResponse } from '../../types';

export const FETCH_ME_QUERY_KEY = 'fetch_me';

const fetchMe = async (): Promise<IAuthenticationResponse | null> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockFetchMe();
  }

  try {
    const response = await axiosInstance.get<IAuthenticationResponse>(
      '/api/v1/auth/me',
      { disableErrorLogging: true },
    );
    return response.data;
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 401) return null;
    throw error;
  }
};

export const useFetchMe = () => {
  return useQuery<IAuthenticationResponse | null, Error>({
    queryKey: [FETCH_ME_QUERY_KEY],
    queryFn: fetchMe,
    staleTime: 5 * 60 * 1000,
    retry: false,
    refetchOnWindowFocus: 'always',
  });
};

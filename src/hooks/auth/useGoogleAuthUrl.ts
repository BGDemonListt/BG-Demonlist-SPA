import { useMutation } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockDelay } from '../../mocks';
import { RoutePage } from '../../types';

const fetchGoogleAuthUrl = async (): Promise<string> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    await mockDelay(150);
    return `${window.location.origin}${RoutePage.PROCESS_OAUTH2}?code=mock-google-oauth-code`;
  }

  const response = await axiosInstance.get<string>('/api/v1/oauth2/url/google');
  return response.data;
};

export const useGoogleAuthUrl = () => {
  return useMutation<string, Error, void>({
    mutationFn: fetchGoogleAuthUrl,
  });
};

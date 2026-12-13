import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockUnlinkDiscord } from '../../mocks';
import type { IPublicUser } from '../../types';
import { FETCH_ME_QUERY_KEY } from './useFetchMe';

const unlinkDiscordRequest = async (): Promise<IPublicUser> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockUnlinkDiscord();
  }

  const response = await axiosInstance.delete<IPublicUser>(
    '/api/v1/oauth2/link/discord',
  );
  return response.data;
};

export const useUnlinkDiscord = () => {
  const queryClient = useQueryClient();

  return useMutation<IPublicUser, Error, void>({
    mutationFn: unlinkDiscordRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [FETCH_ME_QUERY_KEY] });
    },
  });
};

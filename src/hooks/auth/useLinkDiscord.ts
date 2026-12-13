import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockLinkDiscord } from '../../mocks';
import type { IPublicUser } from '../../types';
import { FETCH_ME_QUERY_KEY } from './useFetchMe';

export interface ILinkDiscordData {
  code: string;
  state: string;
}

const linkDiscordRequest = async (
  data: ILinkDiscordData,
): Promise<IPublicUser> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockLinkDiscord(data.code, data.state);
  }

  const response = await axiosInstance.post<IPublicUser>(
    '/api/v1/oauth2/link/discord',
    null,
    { params: { code: data.code, state: data.state } },
  );
  return response.data;
};

export const useLinkDiscord = () => {
  const queryClient = useQueryClient();

  return useMutation<IPublicUser, Error, ILinkDiscordData>({
    mutationFn: linkDiscordRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [FETCH_ME_QUERY_KEY] });
    },
  });
};

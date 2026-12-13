import { useMutation } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockDelay } from '../../mocks';
import { RoutePage } from '../../types';

const fetchDiscordLinkUrl = async (): Promise<string> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    await mockDelay(150);
    return `${window.location.origin}${RoutePage.PROCESS_DISCORD_LINK}?code=mock-discord-code&state=mock-discord-state`;
  }

  const response = await axiosInstance.get<string>(
    '/api/v1/oauth2/url/discord/link',
  );
  return response.data;
};

export const useDiscordLinkUrl = () => {
  return useMutation<string, Error, void>({
    mutationFn: fetchDiscordLinkUrl,
  });
};

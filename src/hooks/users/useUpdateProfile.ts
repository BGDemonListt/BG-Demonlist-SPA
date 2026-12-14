import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockUpdateProfile } from '../../mocks';
import type { IProfileUpdateRequest, IPublicUser } from '../../types';
import { FETCH_ME_QUERY_KEY } from '../auth/useFetchMe';
import { FETCH_PLAYER_DETAILS_QUERY_KEY } from '../players/useFetchPlayerDetails';
import { FETCH_PLAYERS_QUERY_KEY } from '../players/useFetchPlayers';

const updateProfileRequest = async (
  payload: IProfileUpdateRequest,
): Promise<IPublicUser> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockUpdateProfile(payload);
  }

  const response = await axiosInstance.patch<IPublicUser>(
    '/api/v1/users/profile',
    payload,
  );
  return response.data;
};

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();

  return useMutation<IPublicUser, Error, IProfileUpdateRequest>({
    mutationFn: updateProfileRequest,
    onSuccess: (updatedUser) => {
      queryClient.invalidateQueries({ queryKey: [FETCH_ME_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [FETCH_PLAYERS_QUERY_KEY] });
      if (updatedUser.playerId) {
        queryClient.invalidateQueries({
          queryKey: [FETCH_PLAYER_DETAILS_QUERY_KEY, updatedUser.playerId],
        });
      }
    },
  });
};

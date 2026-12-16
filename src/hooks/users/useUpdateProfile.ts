import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockUpdateProfile } from '../../mocks';
import type { IProfileUpdateRequest, IPublicUser } from '../../types';
import { FETCH_ME_QUERY_KEY } from '../auth/useFetchMe';
import { FETCH_PLAYER_DETAILS_QUERY_KEY } from '../players/useFetchPlayerDetails';
import { FETCH_PLAYERS_QUERY_KEY } from '../players/useFetchPlayers';
import { FETCH_ALL_PLAYERS_QUERY_KEY } from '../players/useFetchAllPlayers';
import { FETCH_CLAIMABLE_PLAYERS_QUERY_KEY } from '../players/useFetchClaimablePlayers';

export interface IUpdateProfileMutationVariables {
  userId: string;
  data: IProfileUpdateRequest;
}

const updateProfileRequest = async ({
  userId,
  data,
}: IUpdateProfileMutationVariables): Promise<IPublicUser> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockUpdateProfile(data);
  }

  const response = await axiosInstance.patch<IPublicUser>(
    `/api/v1/users/${userId}/profile`,
    data,
  );
  return response.data;
};

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();

  return useMutation<IPublicUser, Error, IUpdateProfileMutationVariables>({
    mutationFn: updateProfileRequest,
    onSuccess: (updatedUser) => {
      queryClient.invalidateQueries({ queryKey: [FETCH_ME_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [FETCH_PLAYERS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [FETCH_ALL_PLAYERS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [FETCH_CLAIMABLE_PLAYERS_QUERY_KEY] });
      if (updatedUser.playerId) {
        queryClient.invalidateQueries({
          queryKey: [FETCH_PLAYER_DETAILS_QUERY_KEY, updatedUser.playerId],
        });
      }
    },
  });
};

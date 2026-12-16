import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockUpdateBadge } from '../../mocks';
import type { IBadge, IBadgeRequest } from '../../types';
import { FETCH_DEMON_RECORDS_QUERY_KEY } from '../demons/useFetchDemonRecords';
import { FETCH_ALL_PLAYERS_QUERY_KEY } from '../players/useFetchAllPlayers';
import { FETCH_PLAYER_DETAILS_QUERY_KEY } from '../players/useFetchPlayerDetails';
import { FETCH_PLAYERS_QUERY_KEY } from '../players/useFetchPlayers';
import { FETCH_BADGES_QUERY_KEY } from './useFetchBadges';

export interface IUpdateBadgeVariables {
  id: string;
  data: IBadgeRequest;
}

const updateBadge = async ({ id, data }: IUpdateBadgeVariables): Promise<IBadge> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockUpdateBadge(id, data);
  }
  const response = await axiosInstance.put<IBadge>(`/api/v1/badges/${id}`, data);
  return response.data;
};

export const useUpdateBadge = () => {
  const queryClient = useQueryClient();

  return useMutation<IBadge, Error, IUpdateBadgeVariables>({
    mutationFn: updateBadge,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [FETCH_BADGES_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_PLAYERS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_ALL_PLAYERS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_PLAYER_DETAILS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_DEMON_RECORDS_QUERY_KEY] });
    },
  });
};

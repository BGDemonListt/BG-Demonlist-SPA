import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockDeleteBadge } from '../../mocks';
import { FETCH_DEMON_RECORDS_QUERY_KEY } from '../demons/useFetchDemonRecords';
import { FETCH_ADMIN_EVENTS_QUERY_KEY } from '../events/useFetchAdminEvents';
import { FETCH_EVENT_BY_ID_QUERY_KEY } from '../events/useFetchEventById';
import { FETCH_EVENTS_QUERY_KEY } from '../events/useFetchEvents';
import { FETCH_ALL_PLAYERS_QUERY_KEY } from '../players/useFetchAllPlayers';
import { FETCH_PLAYER_DETAILS_QUERY_KEY } from '../players/useFetchPlayerDetails';
import { FETCH_PLAYERS_QUERY_KEY } from '../players/useFetchPlayers';
import { FETCH_BADGES_QUERY_KEY } from './useFetchBadges';

const deleteBadge = async (id: string): Promise<void> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockDeleteBadge(id);
  }
  await axiosInstance.delete(`/api/v1/badges/${id}`);
};

export const useDeleteBadge = () => {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: deleteBadge,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [FETCH_BADGES_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_PLAYERS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_ALL_PLAYERS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_PLAYER_DETAILS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_DEMON_RECORDS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_EVENTS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_ADMIN_EVENTS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_EVENT_BY_ID_QUERY_KEY] });
    },
  });
};

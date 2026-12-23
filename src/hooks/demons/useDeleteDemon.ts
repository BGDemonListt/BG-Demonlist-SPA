import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockDeleteDemon } from '../../mocks';
import { FETCH_ADMIN_EVENTS_QUERY_KEY } from '../events/useFetchAdminEvents';
import { FETCH_EVENTS_QUERY_KEY } from '../events/useFetchEvents';
import { MAP_PACKS_QUERY_KEY } from '../map-packs/useMapPacks';
import { FETCH_ALL_PLAYERS_QUERY_KEY } from '../players/useFetchAllPlayers';
import { FETCH_PLAYER_DETAILS_QUERY_KEY } from '../players/useFetchPlayerDetails';
import { FETCH_PLAYERS_QUERY_KEY } from '../players/useFetchPlayers';
import { FETCH_ADMIN_RECORDS_QUERY_KEY } from '../records/useFetchAdminRecords';
import { FETCH_STATS_QUERY_KEY } from '../stats/useFetchStats';
import { FETCH_ALL_DEMONS_QUERY_KEY } from './useFetchAllDemons';
import { FETCH_DEMON_BY_LEVEL_ID_QUERY_KEY } from './useFetchDemonByLevelId';
import { FETCH_DEMON_OPTIONS_QUERY_KEY } from './useFetchDemonOptions';
import { FETCH_DEMON_RECORDS_QUERY_KEY } from './useFetchDemonRecords';
import { FETCH_DEMONS_QUERY_KEY } from './useFetchDemons';

const deleteDemonRequest = async (id: string): Promise<void> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockDeleteDemon(id);
  }

  await axiosInstance.delete(`/api/v1/demons/${id}`, { disableErrorLogging: true });
};

export const useDeleteDemon = () => {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: deleteDemonRequest,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: MAP_PACKS_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: [FETCH_DEMONS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_ALL_DEMONS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_DEMON_OPTIONS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_DEMON_BY_LEVEL_ID_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_DEMON_RECORDS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_ADMIN_RECORDS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_PLAYERS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_ALL_PLAYERS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_PLAYER_DETAILS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_EVENTS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_ADMIN_EVENTS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_STATS_QUERY_KEY] });
    },
  });
};

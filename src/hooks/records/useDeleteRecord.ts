import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockDeleteRecord } from '../../mocks';
import { FETCH_DEMON_RECORDS_QUERY_KEY } from '../demons/useFetchDemonRecords';
import { FETCH_PLAYERS_QUERY_KEY } from '../players/useFetchPlayers';
import { FETCH_STATS_QUERY_KEY } from '../stats/useFetchStats';
import { FETCH_ADMIN_RECORDS_QUERY_KEY } from './useFetchAdminRecords';
import { FETCH_MY_RECORDS_QUERY_KEY } from './useFetchMyRecords';

const deleteRecordRequest = async (id: string): Promise<void> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockDeleteRecord(id);
  }

  await axiosInstance.delete(`/api/v1/records/${id}`);
};

export const useDeleteRecord = () => {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: deleteRecordRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [FETCH_ADMIN_RECORDS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [FETCH_MY_RECORDS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [FETCH_DEMON_RECORDS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [FETCH_PLAYERS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [FETCH_STATS_QUERY_KEY] });
    },
  });
};

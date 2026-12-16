import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockCreateAcceptedRecord } from '../../mocks';
import type { IRecordSubmission, IRecordSubmissionRequest } from '../../types';
import { FETCH_DEMON_RECORDS_QUERY_KEY } from '../demons/useFetchDemonRecords';
import { FETCH_PLAYERS_QUERY_KEY } from '../players/useFetchPlayers';
import { FETCH_STATS_QUERY_KEY } from '../stats/useFetchStats';
import { FETCH_ADMIN_RECORDS_QUERY_KEY } from './useFetchAdminRecords';
import { FETCH_MY_RECORDS_QUERY_KEY } from './useFetchMyRecords';

const createAcceptedRecordRequest = async (
  payload: IRecordSubmissionRequest,
): Promise<IRecordSubmission> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockCreateAcceptedRecord(payload);
  }

  const response = await axiosInstance.post<IRecordSubmission>(
    '/api/v1/records/admin',
    payload,
  );
  return response.data;
};

export const useCreateAcceptedRecord = () => {
  const queryClient = useQueryClient();

  return useMutation<IRecordSubmission, Error, IRecordSubmissionRequest>({
    mutationFn: createAcceptedRecordRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [FETCH_ADMIN_RECORDS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [FETCH_MY_RECORDS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [FETCH_DEMON_RECORDS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [FETCH_PLAYERS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [FETCH_STATS_QUERY_KEY] });
    },
  });
};

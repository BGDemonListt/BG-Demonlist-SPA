import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockCreateRecord } from '../../mocks';
import type {
  IRecordSubmission,
  IRecordSubmissionRequest,
} from '../../types';
import { FETCH_MY_RECORDS_QUERY_KEY } from './useFetchMyRecords';
import { FETCH_ME_QUERY_KEY } from '../auth/useFetchMe';
import { FETCH_MY_PLAYER_CLAIMS_QUERY_KEY } from '../players/useFetchMyPlayerClaims';

const createRecordRequest = async (
  payload: IRecordSubmissionRequest,
): Promise<IRecordSubmission> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockCreateRecord(payload);
  }

  const { demonId, progress, youtubeUrl, rawFootageUrl, description } = payload;
  const response = await axiosInstance.post<IRecordSubmission>(
    '/api/v1/records',
    {
      demonId,
      progress,
      youtubeUrl,
      rawFootageUrl,
      description,
    },
  );
  return response.data;
};

export const useCreateRecord = () => {
  const queryClient = useQueryClient();

  return useMutation<IRecordSubmission, Error, IRecordSubmissionRequest>({
    mutationFn: createRecordRequest,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: [FETCH_ME_QUERY_KEY] }),
        queryClient.invalidateQueries({ queryKey: [FETCH_MY_PLAYER_CLAIMS_QUERY_KEY] }),
        queryClient.invalidateQueries({ queryKey: [FETCH_MY_RECORDS_QUERY_KEY] }),
      ]),
  });
};

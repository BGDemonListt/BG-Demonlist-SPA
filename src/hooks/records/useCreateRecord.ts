import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockCreateRecord } from '../../mocks';
import type {
  IRecordSubmission,
  IRecordSubmissionRequest,
} from '../../types';
import { FETCH_MY_RECORDS_QUERY_KEY } from './useFetchMyRecords';

const createRecordRequest = async (
  payload: IRecordSubmissionRequest,
): Promise<IRecordSubmission> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockCreateRecord(payload);
  }

  const response = await axiosInstance.post<IRecordSubmission>(
    '/api/v1/records',
    payload,
  );
  return response.data;
};

export const useCreateRecord = () => {
  const queryClient = useQueryClient();

  return useMutation<IRecordSubmission, Error, IRecordSubmissionRequest>({
    mutationFn: createRecordRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [FETCH_MY_RECORDS_QUERY_KEY] });
    },
  });
};

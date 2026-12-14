import { useQuery } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockFetchMyRecords } from '../../mocks';
import type { IRecordSubmission } from '../../types';

export const FETCH_MY_RECORDS_QUERY_KEY = 'fetch_my_records';

const fetchMyRecords = async (
  playerId: string | null,
): Promise<IRecordSubmission[]> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockFetchMyRecords(playerId);
  }

  // Planned backend endpoint (see backend_gaps.md P0-1)
  const response = await axiosInstance.get<IRecordSubmission[]>(
    '/api/v1/records/me',
  );
  return response.data;
};

export const useFetchMyRecords = (playerId: string | null, enabled = true) => {
  return useQuery<IRecordSubmission[], Error>({
    queryKey: [FETCH_MY_RECORDS_QUERY_KEY, playerId ?? 'me'],
    queryFn: () => fetchMyRecords(playerId),
    enabled,
  });
};

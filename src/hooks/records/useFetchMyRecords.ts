import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockFetchMyRecords } from '../../mocks';
import type {
  IFetchMyRecordsParams,
  IPageResponse,
  IRecordSubmission,
} from '../../types';

export const FETCH_MY_RECORDS_QUERY_KEY = 'fetch_my_records';

const fetchMyRecords = async (
  playerId: string | null,
  params: IFetchMyRecordsParams = {},
): Promise<IPageResponse<IRecordSubmission>> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockFetchMyRecords(playerId, params);
  }

  const response = await axiosInstance.get<IPageResponse<IRecordSubmission>>(
    '/api/v1/records/me',
    {
      params: {
        page: params.page ?? 1,
        size: params.size ?? 20,
      },
    },
  );
  return response.data;
};

export const useFetchMyRecords = (
  playerId: string | null,
  params: IFetchMyRecordsParams = {},
  enabled = true,
) => {
  return useQuery<IPageResponse<IRecordSubmission>, Error>({
    queryKey: [
      FETCH_MY_RECORDS_QUERY_KEY,
      playerId ?? 'me',
      params.page ?? 1,
      params.size ?? 20,
    ],
    queryFn: () => fetchMyRecords(playerId, params),
    enabled: Boolean(playerId) && enabled,
    placeholderData: keepPreviousData,
  });
};

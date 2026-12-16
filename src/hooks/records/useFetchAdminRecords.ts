import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockFetchAdminRecords } from '../../mocks';
import type {
  IPageResponse,
  IRecordSubmission,
  RecordSubmissionStatus,
} from '../../types';

export const FETCH_ADMIN_RECORDS_QUERY_KEY = 'fetch_admin_records';

export interface IFetchAdminRecordsParams {
  status?: RecordSubmissionStatus | null;
  search?: string;
  page?: number;
  size?: number;
}

const fetchAdminRecords = async (
  params: IFetchAdminRecordsParams,
): Promise<IPageResponse<IRecordSubmission>> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockFetchAdminRecords(params);
  }

  const response = await axiosInstance.get<IPageResponse<IRecordSubmission>>(
    '/api/v1/records',
    {
      params: {
        status: params.status ?? undefined,
        search: params.search ?? '',
        page: params.page ?? 1,
        size: params.size ?? 20,
      },
    },
  );
  return response.data;
};

export const useFetchAdminRecords = (params: IFetchAdminRecordsParams = {}) => {
  return useQuery<IPageResponse<IRecordSubmission>, Error>({
    queryKey: [
      FETCH_ADMIN_RECORDS_QUERY_KEY,
      params.status ?? 'ALL',
      params.search ?? '',
      params.page ?? 1,
      params.size ?? 20,
    ],
    queryFn: () => fetchAdminRecords(params),
    placeholderData: keepPreviousData,
  });
};

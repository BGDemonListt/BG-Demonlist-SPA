import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockFetchDemonRecords } from '../../mocks';
import type { IDemonRecordsResponse } from '../../types';

export const FETCH_DEMON_RECORDS_QUERY_KEY = 'fetch_demon_records';

export interface IFetchDemonRecordsParams {
  levelId?: number;
  page?: number;
  size?: number;
}

const fetchDemonRecords = async (
  levelId: number,
  page = 1,
  size = 20,
): Promise<IDemonRecordsResponse> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockFetchDemonRecords(levelId, page, size);
  }

  const response = await axiosInstance.get<IDemonRecordsResponse>(
    `/api/v1/demons/${levelId}/records`,
    { params: { page, size } },
  );
  return response.data;
};

export const useFetchDemonRecords = ({
  levelId,
  page = 1,
  size = 20,
}: IFetchDemonRecordsParams) => {
  const isValidLevelId =
    typeof levelId === 'number' && Number.isFinite(levelId) && levelId > 0;

  return useQuery<IDemonRecordsResponse, Error>({
    queryKey: [FETCH_DEMON_RECORDS_QUERY_KEY, levelId, page, size],
    queryFn: () => fetchDemonRecords(levelId!, page, size),
    enabled: isValidLevelId,
    placeholderData: keepPreviousData,
  });
};

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockGetRecordOrder, mockReplaceRecordOrder } from '../../mocks/demon-records.service.mock';
import type { IRecordOrderEntry, IRecordOrderPage, IRecordOrderRequest } from '../../types';
import { RecordOrderConflictError } from '../../utils/recordOrder';
import { FETCH_DEMON_RECORDS_QUERY_KEY } from '../demons/useFetchDemonRecords';
import { FETCH_PLAYER_DETAILS_QUERY_KEY } from '../players/useFetchPlayerDetails';

export interface RecordOrderSnapshot {
  revision: number;
  records: IRecordOrderEntry[];
}

function orderPath(levelId: number) {
  return `/api/v1/demons/${levelId}/records/order`;
}

async function fetchOrderPage(levelId: number, page: number, signal: AbortSignal) {
  const size = 100;
  if (FEATURE_FLAGS.USE_MOCK_API) return mockGetRecordOrder(levelId, page, size);
  const response = await axiosInstance.get<IRecordOrderPage>(orderPath(levelId), {
    params: { page, size },
    signal,
    disableErrorLogging: true,
  });
  return response.data;
}

export function useFetchRecordOrder(levelId: number | null) {
  return useQuery({
    queryKey: ['record_order', levelId],
    enabled: levelId !== null,
    refetchOnWindowFocus: false,
    retry: false,
    queryFn: async ({ signal }): Promise<RecordOrderSnapshot> => {
      if (levelId === null) throw new Error('Select a level.');
      const { revision, records: first } = await fetchOrderPage(levelId, 1, signal);
      const records = [...first.content];
      for (let page = 2; page <= first.totalPages; page++) {
        const next = await fetchOrderPage(levelId, page, signal);
        if (next.revision !== revision) throw new RecordOrderConflictError();
        records.push(...next.records.content);
      }
      return { revision, records };
    },
  });
}

export function useSaveRecordOrder(levelId: number | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ revision, records }: RecordOrderSnapshot) => {
      if (levelId === null) throw new Error('Select a level.');
      const request: IRecordOrderRequest = { revision, recordIds: records.map(({ id }) => id) };
      if (FEATURE_FLAGS.USE_MOCK_API) return mockReplaceRecordOrder(levelId, request);
      try {
        const response = await axiosInstance.put<number>(orderPath(levelId), request, {
          disableErrorLogging: true,
        });
        return response.data;
      } catch (error) {
        if (isAxiosError(error) && error.response?.status === 409) throw new RecordOrderConflictError();
        throw error;
      }
    },
    onSuccess: async (revision, { records }) => {
      const key = ['record_order', levelId];
      await queryClient.cancelQueries({ queryKey: key });
      queryClient.setQueryData<RecordOrderSnapshot>(key, { revision, records });
      void queryClient.invalidateQueries({ queryKey: [FETCH_DEMON_RECORDS_QUERY_KEY, levelId] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_PLAYER_DETAILS_QUERY_KEY] });
    },
  });
}

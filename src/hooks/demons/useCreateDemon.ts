import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockCreateDemon } from '../../mocks';
import type { IDemonDetails, IDemonRequest } from '../../types';
import { FETCH_STATS_QUERY_KEY } from '../stats/useFetchStats';
import { FETCH_ALL_DEMONS_QUERY_KEY } from './useFetchAllDemons';
import { FETCH_DEMON_OPTIONS_QUERY_KEY } from './useFetchDemonOptions';
import { FETCH_DEMONS_QUERY_KEY } from './useFetchDemons';

const createDemonRequest = async (
  payload: IDemonRequest,
): Promise<IDemonDetails> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockCreateDemon(payload);
  }

  const response = await axiosInstance.post<IDemonDetails>(
    '/api/v1/demons',
    payload,
  );
  return response.data;
};

export const useCreateDemon = () => {
  const queryClient = useQueryClient();

  return useMutation<IDemonDetails, Error, IDemonRequest>({
    mutationFn: createDemonRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [FETCH_DEMONS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [FETCH_ALL_DEMONS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [FETCH_DEMON_OPTIONS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [FETCH_STATS_QUERY_KEY] });
    },
  });
};

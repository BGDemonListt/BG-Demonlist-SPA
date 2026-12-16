import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockDeleteDemon } from '../../mocks';
import { FETCH_STATS_QUERY_KEY } from '../stats/useFetchStats';
import { FETCH_ALL_DEMONS_QUERY_KEY } from './useFetchAllDemons';
import { FETCH_DEMON_OPTIONS_QUERY_KEY } from './useFetchDemonOptions';
import { FETCH_DEMONS_QUERY_KEY } from './useFetchDemons';

const deleteDemonRequest = async (id: string): Promise<void> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockDeleteDemon(id);
  }

  await axiosInstance.delete(`/api/v1/demons/${id}`);
};

export const useDeleteDemon = () => {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: deleteDemonRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [FETCH_DEMONS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [FETCH_ALL_DEMONS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [FETCH_DEMON_OPTIONS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [FETCH_STATS_QUERY_KEY] });
    },
  });
};

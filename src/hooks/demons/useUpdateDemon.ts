import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockUpdateDemon } from '../../mocks';
import type { IDemonDetails, IDemonRequest } from '../../types';
import { FETCH_ALL_DEMONS_QUERY_KEY } from './useFetchAllDemons';
import { FETCH_DEMON_BY_LEVEL_ID_QUERY_KEY } from './useFetchDemonByLevelId';
import { FETCH_DEMON_OPTIONS_QUERY_KEY } from './useFetchDemonOptions';
import { FETCH_DEMONS_QUERY_KEY } from './useFetchDemons';

export interface IUpdateDemonVariables {
  levelId: number;
  data: IDemonRequest;
}

const updateDemonRequest = async ({
  levelId,
  data,
}: IUpdateDemonVariables): Promise<IDemonDetails> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockUpdateDemon(levelId, data);
  }

  const response = await axiosInstance.put<IDemonDetails>(
    `/api/v1/demons/${levelId}`,
    data,
  );
  return response.data;
};

export const useUpdateDemon = () => {
  const queryClient = useQueryClient();

  return useMutation<IDemonDetails, Error, IUpdateDemonVariables>({
    mutationFn: updateDemonRequest,
    onSuccess: (_res, vars) => {
      queryClient.invalidateQueries({ queryKey: [FETCH_DEMONS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [FETCH_ALL_DEMONS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [FETCH_DEMON_OPTIONS_QUERY_KEY] });
      queryClient.invalidateQueries({
        queryKey: [FETCH_DEMON_BY_LEVEL_ID_QUERY_KEY, vars.levelId],
      });
    },
  });
};

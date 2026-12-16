import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockToggleDemonThumbnail } from '../../mocks';
import type { IDemonDetails } from '../../types';
import { FETCH_ALL_DEMONS_QUERY_KEY } from './useFetchAllDemons';
import { FETCH_DEMON_BY_LEVEL_ID_QUERY_KEY } from './useFetchDemonByLevelId';
import { FETCH_DEMONS_QUERY_KEY } from './useFetchDemons';

export interface IToggleDemonThumbnailVariables {
  levelId: number;
  enabled: boolean;
}

const toggleDemonThumbnailRequest = async ({
  levelId,
  enabled,
}: IToggleDemonThumbnailVariables): Promise<IDemonDetails> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockToggleDemonThumbnail(levelId, enabled);
  }

  const response = await axiosInstance.patch<IDemonDetails>(
    `/api/v1/demons/${levelId}/thumbnail`,
    { enabled },
  );
  return response.data;
};

export const useToggleDemonThumbnail = () => {
  const queryClient = useQueryClient();

  return useMutation<IDemonDetails, Error, IToggleDemonThumbnailVariables>({
    mutationFn: toggleDemonThumbnailRequest,
    onSuccess: (_res, vars) => {
      queryClient.invalidateQueries({ queryKey: [FETCH_DEMONS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [FETCH_ALL_DEMONS_QUERY_KEY] });
      queryClient.invalidateQueries({
        queryKey: [FETCH_DEMON_BY_LEVEL_ID_QUERY_KEY, vars.levelId],
      });
    },
  });
};

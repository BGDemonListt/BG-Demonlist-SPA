import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockDeleteSkillsetTag } from '../../mocks';
import { FETCH_ALL_DEMONS_QUERY_KEY } from './useFetchAllDemons';
import { FETCH_DEMON_BY_LEVEL_ID_QUERY_KEY } from './useFetchDemonByLevelId';
import { FETCH_DEMONS_QUERY_KEY } from './useFetchDemons';
import { FETCH_SKILLSET_TAGS_QUERY_KEY } from './useFetchSkillsetTags';

const deleteTagRequest = async (id: string): Promise<void> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockDeleteSkillsetTag(id);
  }

  await axiosInstance.delete(`/api/v1/skillset-tags/${id}`);
};

export const useDeleteSkillsetTag = () => {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: deleteTagRequest,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: [FETCH_SKILLSET_TAGS_QUERY_KEY],
      });
      void queryClient.invalidateQueries({ queryKey: [FETCH_DEMONS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_ALL_DEMONS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_DEMON_BY_LEVEL_ID_QUERY_KEY] });
    },
  });
};

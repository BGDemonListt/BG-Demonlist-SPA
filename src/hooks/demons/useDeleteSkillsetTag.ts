import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockDeleteSkillsetTag } from '../../mocks';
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
      queryClient.invalidateQueries({
        queryKey: [FETCH_SKILLSET_TAGS_QUERY_KEY],
      });
      queryClient.invalidateQueries({ queryKey: [FETCH_DEMONS_QUERY_KEY] });
    },
  });
};

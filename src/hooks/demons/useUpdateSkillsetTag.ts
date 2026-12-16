import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockUpdateSkillsetTag } from '../../mocks';
import type { ISkillsetTag } from '../../types';
import { FETCH_ALL_DEMONS_QUERY_KEY } from './useFetchAllDemons';
import { FETCH_DEMON_BY_LEVEL_ID_QUERY_KEY } from './useFetchDemonByLevelId';
import { FETCH_DEMONS_QUERY_KEY } from './useFetchDemons';
import { FETCH_SKILLSET_TAGS_QUERY_KEY } from './useFetchSkillsetTags';

const updateTagRequest = async ({
  id,
  name,
}: {
  id: string;
  name: string;
}): Promise<ISkillsetTag> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockUpdateSkillsetTag(id, name);
  }

  const response = await axiosInstance.put<ISkillsetTag>(
    `/api/v1/skillset-tags/${id}`,
    { name },
  );
  return response.data;
};

export const useUpdateSkillsetTag = () => {
  const queryClient = useQueryClient();

  return useMutation<ISkillsetTag, Error, { id: string; name: string }>({
    mutationFn: updateTagRequest,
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

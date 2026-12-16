import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockCreateSkillsetTag } from '../../mocks';
import type { ISkillsetTag } from '../../types';
import { FETCH_SKILLSET_TAGS_QUERY_KEY } from './useFetchSkillsetTags';

const createTagRequest = async (name: string): Promise<ISkillsetTag> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockCreateSkillsetTag(name);
  }

  const response = await axiosInstance.post<ISkillsetTag>(
    '/api/v1/skillset-tags',
    { name },
  );
  return response.data;
};

export const useCreateSkillsetTag = () => {
  const queryClient = useQueryClient();

  return useMutation<ISkillsetTag, Error, string>({
    mutationFn: createTagRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [FETCH_SKILLSET_TAGS_QUERY_KEY],
      });
    },
  });
};

import { useQuery } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockFetchSkillsetTags } from '../../mocks';
import type { ISkillsetTag } from '../../types';

export const FETCH_SKILLSET_TAGS_QUERY_KEY = 'fetch_skillset_tags';

const fetchSkillsetTags = async (): Promise<ISkillsetTag[]> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockFetchSkillsetTags();
  }

  const response = await axiosInstance.get<ISkillsetTag[]>(
    '/api/v1/skillset-tags',
  );
  return response.data;
};

export const useFetchSkillsetTags = () => {
  return useQuery<ISkillsetTag[], Error>({
    queryKey: [FETCH_SKILLSET_TAGS_QUERY_KEY],
    queryFn: fetchSkillsetTags,
    staleTime: 10 * 60 * 1000,
  });
};

import { useQuery } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockFetchDemonByLevelId } from '../../mocks';
import type { IDemonDetails } from '../../types';

export const FETCH_DEMON_BY_LEVEL_ID_QUERY_KEY = 'fetch_demon_by_level_id';

const fetchDemonByLevelId = async (levelId: number): Promise<IDemonDetails> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockFetchDemonByLevelId(levelId);
  }

  const response = await axiosInstance.get<IDemonDetails>(
    `/api/v1/demons/${levelId}`,
  );
  return response.data;
};

export const useFetchDemonByLevelId = (levelId?: number) => {
  const isValidLevelId =
    typeof levelId === 'number' && Number.isFinite(levelId) && levelId > 0;

  return useQuery<IDemonDetails, Error>({
    queryKey: [FETCH_DEMON_BY_LEVEL_ID_QUERY_KEY, levelId],
    queryFn: () => fetchDemonByLevelId(levelId!),
    enabled: isValidLevelId,
  });
};

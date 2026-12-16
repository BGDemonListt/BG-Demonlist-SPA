import { useMutation } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockLookupGdLevel } from '../../mocks';
import type { IGDLevelLookup } from '../../types';

const lookupGdLevelRequest = async (
  levelId: string,
): Promise<IGDLevelLookup> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockLookupGdLevel(levelId);
  }

  const response = await axiosInstance.get<IGDLevelLookup>(
    `/gd/api/${encodeURIComponent(levelId.trim())}`,
  );
  return response.data;
};

export const useLookupGdLevel = () => {
  return useMutation<IGDLevelLookup, Error, string>({
    mutationFn: lookupGdLevelRequest,
  });
};

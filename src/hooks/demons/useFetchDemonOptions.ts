import { useQuery } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockFetchDemonOptions } from '../../mocks';
import type { IDemonOption, IFetchDemonOptionsParams } from '../../types';

export const FETCH_DEMON_OPTIONS_QUERY_KEY = 'fetch_demon_options';

const fetchDemonOptions = async (
  params: IFetchDemonOptionsParams,
): Promise<IDemonOption[]> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockFetchDemonOptions(params);
  }

  const response = await axiosInstance.get<IDemonOption[]>(
    '/api/v1/demons/options',
    {
      params: {
        minPosition: params.minPosition,
        maxPosition: params.maxPosition,
      },
    },
  );
  return response.data;
};

export const useFetchDemonOptions = (params: IFetchDemonOptionsParams = {}) => {
  return useQuery<IDemonOption[], Error>({
    queryKey: [
      FETCH_DEMON_OPTIONS_QUERY_KEY,
      params.minPosition ?? null,
      params.maxPosition ?? null,
    ],
    queryFn: () => fetchDemonOptions(params),
    staleTime: 5 * 60 * 1000,
  });
};

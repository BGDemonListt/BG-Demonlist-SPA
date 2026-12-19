import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockUpdateGuidelines } from '../../mocks/guidelines.mock';
import type { IGuidelines, IGuidelinesRequest } from '../../types';
import { FETCH_GUIDELINES_QUERY_KEY } from './useFetchGuidelines';

export const useUpdateGuidelines = () => {
  const queryClient = useQueryClient();
  return useMutation<IGuidelines, Error, IGuidelinesRequest>({
    mutationFn: async (data) => {
      if (FEATURE_FLAGS.USE_MOCK_API) return mockUpdateGuidelines(data);
      const response = await axiosInstance.put<IGuidelines>('/api/v1/guidelines', data);
      return response.data;
    },
    onSuccess: async (data) => {
      await queryClient.cancelQueries({ queryKey: [FETCH_GUIDELINES_QUERY_KEY] });
      queryClient.setQueryData([FETCH_GUIDELINES_QUERY_KEY], data);
    },
  });
};

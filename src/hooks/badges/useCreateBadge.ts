import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockCreateBadge } from '../../mocks';
import type { IBadge, IBadgeRequest } from '../../types';
import { FETCH_BADGES_QUERY_KEY } from './useFetchBadges';

const createBadge = async (data: IBadgeRequest): Promise<IBadge> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockCreateBadge(data);
  }
  const response = await axiosInstance.post<IBadge>('/api/v1/badges', data);
  return response.data;
};

export const useCreateBadge = () => {
  const queryClient = useQueryClient();

  return useMutation<IBadge, Error, IBadgeRequest>({
    mutationFn: createBadge,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [FETCH_BADGES_QUERY_KEY] });
    },
  });
};

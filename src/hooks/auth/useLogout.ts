import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockLogout } from '../../mocks';
import { FETCH_ME_QUERY_KEY } from './useFetchMe';

const logoutRequest = async (): Promise<void> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    await mockLogout();
    return;
  }

  await axiosInstance.post('/api/v1/auth/logout');
};

export const useLogout = () => {
  const queryClient = useQueryClient();

  return useMutation<void, Error, void>({
    mutationFn: logoutRequest,
    onSuccess: () => {
      queryClient.setQueryData([FETCH_ME_QUERY_KEY], null);
      queryClient.invalidateQueries({ queryKey: [FETCH_ME_QUERY_KEY] });
    },
  });
};

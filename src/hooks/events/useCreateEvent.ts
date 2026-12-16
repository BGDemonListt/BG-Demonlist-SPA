import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockCreateEvent } from '../../mocks';
import type { ICommunityEvent, IEventRequest } from '../../types';
import { FETCH_ADMIN_EVENTS_QUERY_KEY } from './useFetchAdminEvents';
import { FETCH_EVENTS_QUERY_KEY } from './useFetchEvents';

const createEvent = async (data: IEventRequest): Promise<ICommunityEvent> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockCreateEvent(data);
  }
  const response = await axiosInstance.post<ICommunityEvent>('/api/v1/events', data);
  return response.data;
};

export const useCreateEvent = () => {
  const queryClient = useQueryClient();

  return useMutation<ICommunityEvent, Error, IEventRequest>({
    mutationFn: createEvent,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [FETCH_ADMIN_EVENTS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_EVENTS_QUERY_KEY] });
    },
  });
};

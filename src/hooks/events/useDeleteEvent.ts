import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockDeleteEvent } from '../../mocks';
import { FETCH_ADMIN_EVENTS_QUERY_KEY } from './useFetchAdminEvents';
import { FETCH_EVENT_BY_ID_QUERY_KEY } from './useFetchEventById';
import { FETCH_EVENTS_QUERY_KEY } from './useFetchEvents';

const deleteEvent = async (id: string): Promise<void> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockDeleteEvent(id);
  }
  await axiosInstance.delete(`/api/v1/events/${id}`);
};

export const useDeleteEvent = () => {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: deleteEvent,
    onSuccess: (_, id) => {
      void queryClient.invalidateQueries({ queryKey: [FETCH_ADMIN_EVENTS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_EVENTS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_EVENT_BY_ID_QUERY_KEY, id] });
    },
  });
};

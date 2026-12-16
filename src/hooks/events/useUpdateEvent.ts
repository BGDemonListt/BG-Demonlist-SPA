import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockUpdateEvent } from '../../mocks';
import type { ICommunityEvent, IEventRequest } from '../../types';
import { FETCH_ADMIN_EVENTS_QUERY_KEY } from './useFetchAdminEvents';
import { FETCH_EVENT_BY_ID_QUERY_KEY } from './useFetchEventById';
import { FETCH_EVENTS_QUERY_KEY } from './useFetchEvents';

export interface IUpdateEventVariables {
  id: string;
  data: IEventRequest;
}

const updateEvent = async ({
  id,
  data,
}: IUpdateEventVariables): Promise<ICommunityEvent> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockUpdateEvent(id, data);
  }
  const response = await axiosInstance.put<ICommunityEvent>(
    `/api/v1/events/${id}`,
    data,
  );
  return response.data;
};

export const useUpdateEvent = () => {
  const queryClient = useQueryClient();

  return useMutation<ICommunityEvent, Error, IUpdateEventVariables>({
    mutationFn: updateEvent,
    onSuccess: (_, { id }) => {
      void queryClient.invalidateQueries({ queryKey: [FETCH_ADMIN_EVENTS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_EVENTS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_EVENT_BY_ID_QUERY_KEY, id] });
    },
  });
};

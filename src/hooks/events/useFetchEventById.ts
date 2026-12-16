import { useQuery } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockFetchEventById } from '../../mocks';
import type { ICommunityEvent } from '../../types';

export const FETCH_EVENT_BY_ID_QUERY_KEY = 'fetch_event_by_id';

const fetchEventById = async (id: string): Promise<ICommunityEvent> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockFetchEventById(id);
  }

  const response = await axiosInstance.get<ICommunityEvent>(
    `/api/v1/events/${id}`,
  );
  return response.data;
};

export const useFetchEventById = (id?: string) => {
  return useQuery<ICommunityEvent, Error>({
    queryKey: [FETCH_EVENT_BY_ID_QUERY_KEY, id],
    queryFn: () => fetchEventById(id!),
    enabled: Boolean(id),
  });
};

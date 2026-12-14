import { useQuery } from '@tanstack/react-query';
import { MOCK_EVENTS, mockDelay } from '../../mocks';
import type { ICommunityEvent } from '../../types';

export const FETCH_EVENTS_QUERY_KEY = 'fetch_events';

const fetchEvents = async (): Promise<ICommunityEvent[]> => {
  await mockDelay(120);
  return MOCK_EVENTS;
};

export const useFetchEvents = () => {
  return useQuery<ICommunityEvent[], Error>({
    queryKey: [FETCH_EVENTS_QUERY_KEY],
    queryFn: fetchEvents,
    staleTime: 10 * 60 * 1000,
  });
};

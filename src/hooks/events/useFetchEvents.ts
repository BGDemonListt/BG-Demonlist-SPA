import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockFetchEvents } from '../../mocks';
import type {
  ICommunityEvent,
  IFetchEventsParams,
  IPageResponse,
} from '../../types';

export const FETCH_EVENTS_QUERY_KEY = 'fetch_events';

const fetchEvents = async (
  params: IFetchEventsParams,
): Promise<IPageResponse<ICommunityEvent>> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockFetchEvents(params);
  }

  const response = await axiosInstance.get<IPageResponse<ICommunityEvent>>(
    '/api/v1/events',
    {
      params: {
        search: params.search ?? '',
        page: params.page ?? 1,
        size: params.size ?? 20,
      },
    },
  );
  return response.data;
};

export const useFetchEvents = (params: IFetchEventsParams = {}) => {
  return useQuery<IPageResponse<ICommunityEvent>, Error>({
    queryKey: [
      FETCH_EVENTS_QUERY_KEY,
      params.search ?? '',
      params.page ?? 1,
      params.size ?? 20,
    ],
    queryFn: () => fetchEvents(params),
    placeholderData: keepPreviousData,
  });
};

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockFetchAdminEvents } from '../../mocks';
import type {
  ICommunityEvent,
  IFetchAdminEventsParams,
  IPageResponse,
} from '../../types';

export const FETCH_ADMIN_EVENTS_QUERY_KEY = 'fetch_admin_events';

const fetchAdminEvents = async (
  params: IFetchAdminEventsParams,
): Promise<IPageResponse<ICommunityEvent>> => {
  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockFetchAdminEvents(params);
  }

  const response = await axiosInstance.get<IPageResponse<ICommunityEvent>>(
    '/api/v1/events/admin',
    {
      params: {
        active: params.active ?? undefined,
        search: params.search ?? '',
        page: params.page ?? 1,
        size: params.size ?? 20,
      },
    },
  );
  return response.data;
};

export const useFetchAdminEvents = (params: IFetchAdminEventsParams = {}) => {
  return useQuery<IPageResponse<ICommunityEvent>, Error>({
    queryKey: [
      FETCH_ADMIN_EVENTS_QUERY_KEY,
      params.active ?? 'ALL',
      params.search ?? '',
      params.page ?? 1,
      params.size ?? 20,
    ],
    queryFn: () => fetchAdminEvents(params),
    placeholderData: keepPreviousData,
  });
};

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockUpdateRecord } from '../../mocks';
import type { IRecordModerationRequest, IRecordSubmission } from '../../types';
import { FETCH_DEMON_RECORDS_QUERY_KEY } from '../demons/useFetchDemonRecords';
import { MAP_PACK_PREVIEW_QUERY_KEY, MAP_PACK_PROGRESS_QUERY_KEY } from '../map-packs/useMapPacks';
import { FETCH_ALL_PLAYERS_QUERY_KEY } from '../players/useFetchAllPlayers';
import { FETCH_PLAYER_DETAILS_QUERY_KEY } from '../players/useFetchPlayerDetails';
import { FETCH_PLAYER_LOOKUP_QUERY_KEY } from '../players/useFetchPlayerLookup';
import { FETCH_PLAYERS_QUERY_KEY } from '../players/useFetchPlayers';
import { FETCH_STATS_QUERY_KEY } from '../stats/useFetchStats';
import { FETCH_ADMIN_RECORDS_QUERY_KEY } from './useFetchAdminRecords';
import { FETCH_MY_RECORDS_QUERY_KEY } from './useFetchMyRecords';

const updateRecordRequest = async (
  payload: IRecordModerationRequest,
): Promise<IRecordSubmission> => {
  const moderationBody: IRecordModerationRequest = {
    id: payload.id,
    status: payload.status,
  };

  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockUpdateRecord(moderationBody);
  }

  const response = await axiosInstance.put<IRecordSubmission>(
    '/api/v1/records',
    moderationBody,
  );
  return response.data;
};

export const useUpdateRecord = () => {
  const queryClient = useQueryClient();

  return useMutation<IRecordSubmission, Error, IRecordModerationRequest>({
    mutationFn: updateRecordRequest,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: MAP_PACK_PREVIEW_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: MAP_PACK_PROGRESS_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: [FETCH_ADMIN_RECORDS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_MY_RECORDS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_DEMON_RECORDS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_PLAYERS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_ALL_PLAYERS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_PLAYER_DETAILS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_PLAYER_LOOKUP_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [FETCH_STATS_QUERY_KEY] });
    },
  });
};

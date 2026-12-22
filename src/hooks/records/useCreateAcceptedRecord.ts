import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import { mockCreateAcceptedRecord } from '../../mocks';
import type { IAdminRecordCreateRequest, IRecordSubmission } from '../../types';
import { FETCH_DEMON_RECORDS_QUERY_KEY } from '../demons/useFetchDemonRecords';
import { MAP_PACK_PREVIEW_QUERY_KEY, MAP_PACK_PROGRESS_QUERY_KEY } from '../map-packs/useMapPacks';
import { FETCH_ALL_PLAYERS_QUERY_KEY } from '../players/useFetchAllPlayers';
import { FETCH_PLAYER_DETAILS_QUERY_KEY } from '../players/useFetchPlayerDetails';
import { FETCH_PLAYER_LOOKUP_QUERY_KEY } from '../players/useFetchPlayerLookup';
import { FETCH_PLAYERS_QUERY_KEY } from '../players/useFetchPlayers';
import { FETCH_STATS_QUERY_KEY } from '../stats/useFetchStats';
import { FETCH_ADMIN_RECORDS_QUERY_KEY } from './useFetchAdminRecords';
import { FETCH_MY_RECORDS_QUERY_KEY } from './useFetchMyRecords';

const createAcceptedRecordRequest = async (
  payload: IAdminRecordCreateRequest,
): Promise<IRecordSubmission> => {
  const trimmedDescription = payload.description?.trim();
  const body: IAdminRecordCreateRequest = {
    playerId: payload.playerId,
    demonId: payload.demonId,
    progress: payload.progress,
    youtubeUrl: payload.youtubeUrl.trim(),
    rawFootageUrl: payload.rawFootageUrl.trim(),
    ...(trimmedDescription ? { description: trimmedDescription } : {}),
  };

  if (FEATURE_FLAGS.USE_MOCK_API) {
    return mockCreateAcceptedRecord(body);
  }

  const response = await axiosInstance.post<IRecordSubmission>(
    '/api/v1/records/admin',
    body,
  );
  return response.data;
};

export const useCreateAcceptedRecord = () => {
  const queryClient = useQueryClient();

  return useMutation<IRecordSubmission, Error, IAdminRecordCreateRequest>({
    mutationFn: createAcceptedRecordRequest,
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

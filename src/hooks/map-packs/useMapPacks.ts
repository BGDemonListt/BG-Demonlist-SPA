import { keepPreviousData, useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import {
  mockDeleteMapPack,
  mockFetchMapPack,
  mockFetchMapPackProgress,
  mockFetchMapPacks,
  mockPreviewMapPackBonus,
  mockSaveMapPack,
} from '../../mocks/map-packs.mock';
import type { IPageResponse } from '../../types';
import type {
  IMapPack,
  IMapPackBonusPreview,
  IMapPackBonusPreviewRequest,
  IMapPackProgress,
  IMapPackRequest,
  IMapPackSummary,
} from '../../types/interfaces/map-pack.interface';
import { FETCH_ALL_PLAYERS_QUERY_KEY } from '../players/useFetchAllPlayers';
import { FETCH_PLAYER_DETAILS_QUERY_KEY } from '../players/useFetchPlayerDetails';
import { FETCH_PLAYER_LOOKUP_QUERY_KEY } from '../players/useFetchPlayerLookup';
import { FETCH_PLAYERS_QUERY_KEY } from '../players/useFetchPlayers';
import { FETCH_STATS_QUERY_KEY } from '../stats/useFetchStats';

const API_PATH = '/api/v1/map-packs';
export const MAP_PACKS_QUERY_KEY = ['map-packs'] as const;
export const MAP_PACK_PROGRESS_QUERY_KEY = [...MAP_PACKS_QUERY_KEY, 'progress'] as const;
export const MAP_PACK_PREVIEW_QUERY_KEY = [...MAP_PACKS_QUERY_KEY, 'preview'] as const;

export function useFetchMapPacks(name: string, page: number, size: number) {
  return useQuery({
    queryKey: [...MAP_PACKS_QUERY_KEY, 'list', name, page, size],
    queryFn: async ({ signal }) => {
      if (FEATURE_FLAGS.USE_MOCK_API) return mockFetchMapPacks(name, page, size);
      const { data } = await axiosInstance.get<IPageResponse<IMapPackSummary>>(API_PATH, {
        params: { name, page, size },
        signal,
        disableErrorLogging: true,
      });
      return data;
    },
    placeholderData: keepPreviousData,
  });
}

export function useFetchMapPack(id: string, enabled: boolean) {
  return useQuery({
    queryKey: [...MAP_PACKS_QUERY_KEY, 'detail', id],
    enabled,
    queryFn: async ({ signal }) => {
      if (FEATURE_FLAGS.USE_MOCK_API) return mockFetchMapPack(id);
      const { data } = await axiosInstance.get<IMapPack>(API_PATH + '/' + id, { signal, disableErrorLogging: true });
      return data;
    },
  });
}

export function useFetchMapPackProgress(playerId: string, page: number, enabled: boolean) {
  return useQuery({
    queryKey: [...MAP_PACK_PROGRESS_QUERY_KEY, playerId, page],
    enabled,
    queryFn: async ({ signal }) => {
      if (FEATURE_FLAGS.USE_MOCK_API) return mockFetchMapPackProgress(playerId, page);
      const { data } = await axiosInstance.get<IPageResponse<IMapPackProgress>>(
        '/api/v1/players/' + playerId + '/map-packs',
        { params: { page }, signal, disableErrorLogging: true },
      );
      return data;
    },
    placeholderData: keepPreviousData,
  });
}

export function usePreviewMapPackBonus(request: IMapPackBonusPreviewRequest) {
  const enabled = Boolean(request.playerId || request.addedDemonIds.length);
  return useQuery({
    queryKey: [...MAP_PACK_PREVIEW_QUERY_KEY, request],
    enabled,
    gcTime: 30_000,
    queryFn: async ({ signal }) => {
      if (FEATURE_FLAGS.USE_MOCK_API) return mockPreviewMapPackBonus(request);
      const { data } = await axiosInstance.post<IMapPackBonusPreview>(API_PATH + '/bonus-preview', request, {
        signal,
        disableErrorLogging: true,
      });
      return data;
    },
  });
}

export function useSaveMapPack() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, request }: { id?: string; request: IMapPackRequest }) => {
      if (FEATURE_FLAGS.USE_MOCK_API) return mockSaveMapPack(id, request);
      const { data } = id
        ? await axiosInstance.put<IMapPack>(API_PATH + '/' + id, request)
        : await axiosInstance.post<IMapPack>(API_PATH, request);
      return data;
    },
    onSuccess: () => invalidatePackChanges(client),
  });
}

export function useDeleteMapPack() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (FEATURE_FLAGS.USE_MOCK_API) return mockDeleteMapPack(id);
      await axiosInstance.delete(API_PATH + '/' + id);
    },
    onSuccess: () => invalidatePackChanges(client),
  });
}

function invalidatePackChanges(client: QueryClient) {
  void client.invalidateQueries({ queryKey: MAP_PACKS_QUERY_KEY });
  for (const key of [FETCH_PLAYERS_QUERY_KEY, FETCH_ALL_PLAYERS_QUERY_KEY, FETCH_PLAYER_DETAILS_QUERY_KEY,
    FETCH_PLAYER_LOOKUP_QUERY_KEY, FETCH_STATS_QUERY_KEY]) {
    void client.invalidateQueries({ queryKey: [key] });
  }
}

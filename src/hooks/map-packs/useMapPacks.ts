import { keepPreviousData, useInfiniteQuery, useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { FEATURE_FLAGS } from '../../constants';
import { axiosInstance } from '../../lib/axios';
import {
  mockDeleteMapPack,
  mockFetchMapPack,
  mockFetchMapPackProgress,
  mockFetchMapPacks,
  mockPreviewMapPackBonus,
  mockSaveMapPack,
  mockFetchTiers,
  mockSaveTier,
  mockMoveTier,
  mockDeleteTier,
} from '../../mocks/map-packs.mock';
import type { IPageResponse } from '../../types';
import type {
  IMapPack,
  IMapPackBonusPreview,
  IMapPackBonusPreviewRequest,
  IMapPackProgress,
  IMapPackRequest,
  IMapPackSummary,
  IMapPackTier,
  IMapPackTierEntry,
  IMapPackTierRequest,
  MapPackTierDirection,
} from '../../types/interfaces/map-pack.interface';
import { FETCH_ALL_PLAYERS_QUERY_KEY } from '../players/useFetchAllPlayers';
import { FETCH_PLAYER_DETAILS_QUERY_KEY } from '../players/useFetchPlayerDetails';
import { FETCH_PLAYER_LOOKUP_QUERY_KEY } from '../players/useFetchPlayerLookup';
import { FETCH_PLAYERS_QUERY_KEY } from '../players/useFetchPlayers';
import { FETCH_STATS_QUERY_KEY } from '../stats/useFetchStats';

const API_PATH = '/api/v1/map-packs';
const TIERS_PATH = '/api/v1/map-pack-tiers';
const TIERS_KEY = ['map-pack-tiers'] as const;
export const MAP_PACKS_QUERY_KEY = ['map-packs'] as const;
export const MAP_PACK_PROGRESS_QUERY_KEY = [...MAP_PACKS_QUERY_KEY, 'progress'] as const;
export const MAP_PACK_PREVIEW_QUERY_KEY = [...MAP_PACKS_QUERY_KEY, 'preview'] as const;

export function useFetchMapPacks(name: string, page: number, size: number, tierId?: string) {
  return useQuery({
    queryKey: [...MAP_PACKS_QUERY_KEY, 'list', name, page, size, tierId],
    queryFn: async ({ signal }) => {
      if (FEATURE_FLAGS.USE_MOCK_API) return mockFetchMapPacks(name, page, size, tierId);
      const { data } = await axiosInstance.get<IPageResponse<IMapPackSummary>>(API_PATH, {
        params: { name, page, size, tierId },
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
  void client.invalidateQueries({ queryKey: TIERS_KEY });
  void client.invalidateQueries({ queryKey: MAP_PACKS_QUERY_KEY });
  for (const key of [FETCH_PLAYERS_QUERY_KEY, FETCH_ALL_PLAYERS_QUERY_KEY, FETCH_PLAYER_DETAILS_QUERY_KEY,
    FETCH_PLAYER_LOOKUP_QUERY_KEY, FETCH_STATS_QUERY_KEY]) {
    void client.invalidateQueries({ queryKey: [key] });
  }
}

async function fetchTiers(page: number, signal: AbortSignal) {
  if (FEATURE_FLAGS.USE_MOCK_API) return mockFetchTiers(page, 20);
  const { data } = await axiosInstance.get<IPageResponse<IMapPackTierEntry>>(TIERS_PATH, {
    params: { page, size: 20 }, signal, disableErrorLogging: true,
  });
  return data;
}

export function useFetchMapPackTiers(page: number) {
  return useQuery({
    queryKey: [...TIERS_KEY, 'page', page],
    queryFn: ({ signal }) => fetchTiers(page, signal),
    placeholderData: keepPreviousData,
  });
}

export function useMapPackTierOptions() {
  return useInfiniteQuery({
    queryKey: [...TIERS_KEY, 'options'],
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) => fetchTiers(pageParam, signal),
    getNextPageParam: (last) => last.page < last.totalPages ? last.page + 1 : undefined,
  });
}

type TierMutation =
  | { action: 'save'; id?: string; request: IMapPackTierRequest }
  | { action: 'move'; id: string; direction: MapPackTierDirection }
  | { action: 'delete'; id: string; replacementTierId?: string };

export function useMutateMapPackTier() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (change: TierMutation) => {
      if (FEATURE_FLAGS.USE_MOCK_API) {
        switch (change.action) {
          case 'save': return mockSaveTier(change.id, change.request);
          case 'move': return mockMoveTier(change.id, change.direction);
          case 'delete': return mockDeleteTier(change.id, change.replacementTierId);
        }
      }
      const path = TIERS_PATH + '/' + change.id;
      const options = { disableErrorLogging: true };
      switch (change.action) {
        case 'save':
          return change.id
            ? (await axiosInstance.put<IMapPackTier>(path, change.request, options)).data
            : (await axiosInstance.post<IMapPackTier>(TIERS_PATH, change.request, options)).data;
        case 'move':
          await axiosInstance.put(path + '/order', null, { ...options, params: { direction: change.direction } });
          break;
        case 'delete':
          await axiosInstance.delete(path, { ...options, params: { replacementTierId: change.replacementTierId } });
          break;
      }
    },
    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: TIERS_KEY }),
        client.invalidateQueries({ queryKey: MAP_PACKS_QUERY_KEY, predicate: ({ queryKey }) => queryKey[1] !== 'preview' }),
      ]);
    },
  });
}

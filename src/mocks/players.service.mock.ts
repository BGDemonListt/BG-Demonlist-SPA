import { PLAYERS_PAGE_SIZE } from '../constants';
import type {
  IFetchPlayersParams,
  IPageResponse,
  IPlayerDetails,
  IPlayerSummary,
  IRegion,
} from '../types';
import { mockDelay } from './delay';
import { mockFirstVictorDelta } from './demon-records.service.mock';
import { mockMapPackBonus } from './map-packs.mock';
import { MOCK_PLAYERS, toPlayerSummary } from './players.mock';
import { MOCK_REGIONS } from './regions.mock';

export async function mockFetchPlayers(
  params: IFetchPlayersParams = {},
): Promise<IPageResponse<IPlayerSummary>> {
  await mockDelay(180);

  const {
    page = 1,
    name = '',
    region = null,
    pageSize = PLAYERS_PAGE_SIZE,
  } = params;

  const normalizedQuery = name.trim().toLowerCase();

  const rankedPool = rankedMockPlayers().filter((player) => !region || player.region?.code === region)
    .map((player, idx) => ({
      ...toPlayerSummary(player),
      position: region ? idx + 1 : player.position,
    }));

  const filtered = normalizedQuery
    ? rankedPool.filter((player) =>
        player.name.toLowerCase().includes(normalizedQuery),
      )
    : rankedPool;

  const safePage = Math.max(1, page);
  const totalElements = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalElements / pageSize));
  const start = (safePage - 1) * pageSize;
  const content = filtered.slice(start, start + pageSize);

  return {
    content,
    page: safePage,
    size: pageSize,
    totalElements,
    totalPages,
  };
}

export async function mockFetchPlayerDetails(
  id: string,
): Promise<IPlayerDetails> {
  await mockDelay(180);

  const player = MOCK_PLAYERS.find((p) => p.id === id);
  if (!player) {
    throw new Error('Player not found.');
  }

  return {
    ...player,
    points: player.points + mockMapPackBonus(id),
    position: rankedMockPlayers().find((ranked) => ranked.id === id)?.position ?? null,
    firstVictorsCount: Math.max(0, (player.firstVictorsCount ?? 0) + mockFirstVictorDelta(id)),
    completedDemons: [...player.completedDemons].sort(
      (a, b) => a.position - b.position,
    ),
  };
}

function rankedMockPlayers() {
  return MOCK_PLAYERS.filter((player) => player.position !== null && player.points > 0)
    .map((player) => ({ ...player, points: player.points + mockMapPackBonus(player.id) }))
    .sort((a, b) => b.points - a.points || (a.position ?? 0) - (b.position ?? 0))
    .map((player, index) => ({ ...player, position: index + 1 }));
}

export async function mockFetchRegions(): Promise<IRegion[]> {
  await mockDelay(100);
  return [...MOCK_REGIONS];
}

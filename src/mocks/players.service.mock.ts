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

  const rankedPool = MOCK_PLAYERS.filter((player) => {
    if (player.points <= 0 || player.position === null) {
      return false;
    }

    if (region && player.region?.code !== region) {
      return false;
    }

    return true;
  })
    .sort((a, b) => (a.position ?? 9999) - (b.position ?? 9999))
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
    firstVictorsCount: Math.max(0, (player.firstVictorsCount ?? 0) + mockFirstVictorDelta(id)),
    completedDemons: [...player.completedDemons].sort(
      (a, b) => a.position - b.position,
    ),
  };
}

export async function mockFetchRegions(): Promise<IRegion[]> {
  await mockDelay(100);
  return [...MOCK_REGIONS];
}

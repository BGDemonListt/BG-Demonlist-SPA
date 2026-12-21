import {
  PlayerClaimStatus,
  type IFetchClaimablePlayersParams,
  type IMyPlayerClaimState,
  type IPageResponse,
  type IPlayerClaimRequest,
  type IPlayerLookup,
} from '../types';
import { getStoredMockSession, mockUsersStore } from './auth.store.mock';
import { mockDelay } from './delay';
import { MOCK_PLAYERS, toPlayerSummary } from './players.mock';
import { MOCK_PLAYER_CLAIMS } from './users.mock';

export async function mockFetchClaimablePlayers(
  params: IFetchClaimablePlayersParams = {},
): Promise<IPageResponse<IPlayerLookup>> {
  await mockDelay(150);

  const { name = '', page = 1, size = 20 } = params;
  const query = name.trim().toLowerCase();

  const claimedPlayerIds = new Set(
    mockUsersStore.map((u) => u.playerId).filter((id): id is string => Boolean(id)),
  );

  const filtered: IPlayerLookup[] = MOCK_PLAYERS.filter(
    (p) =>
      !claimedPlayerIds.has(p.id) &&
      (!query || p.name.toLowerCase().includes(query)),
  ).map((p) => ({
    id: p.id,
    name: p.name,
    region: p.region,
    points: p.points,
    position: p.position,
    owned: false,
  }));

  const safePage = Math.max(1, page);
  const start = (safePage - 1) * size;
  return {
    content: filtered.slice(start, start + size),
    page: safePage,
    size,
    totalElements: filtered.length,
    totalPages: Math.max(1, Math.ceil(filtered.length / size)),
  };
}

export async function mockFetchMyPlayerClaims(
  userId?: string,
): Promise<IMyPlayerClaimState> {
  await mockDelay(140);

  const session = getStoredMockSession();
  const effectiveUserId = userId ?? session?.user.id;
  if (!effectiveUserId) {
    return { player: null, pendingClaim: null };
  }

  const user = mockUsersStore.find((u) => u.id === effectiveUserId);
  const linkedPlayerId = user?.playerId ?? (session?.user.id === effectiveUserId ? session.user.playerId : null);
  const linkedPlayer = linkedPlayerId
    ? MOCK_PLAYERS.find((p) => p.id === linkedPlayerId) ?? null
    : null;

  const pendingClaim =
    MOCK_PLAYER_CLAIMS
      .filter(
        (claim) =>
          claim.requesterId === effectiveUserId &&
          claim.status === PlayerClaimStatus.PENDING,
      )
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )[0] ?? null;

  return {
    player: linkedPlayer ? toPlayerSummary(linkedPlayer) : null,
    pendingClaim,
  };
}

export async function mockCreatePlayerClaim(
  playerId: string,
): Promise<IPlayerClaimRequest> {
  await mockDelay(240);

  const session = getStoredMockSession();
  if (!session) {
    throw new Error('You must be signed in to claim a player profile.');
  }

  if (!session.canRequestPlayerClaim) {
    throw new Error('Player claims are unavailable after any record submission.');
  }

  const targetPlayer = MOCK_PLAYERS.find((p) => p.id === playerId);
  if (!targetPlayer) {
    throw new Error('Selected player was not found.');
  }
  if (mockUsersStore.some((user) => user.playerId === playerId)) {
    throw new Error('This player is already assigned to a user.');
  }

  const hasPending = MOCK_PLAYER_CLAIMS.some(
    (c) =>
      c.requesterId === session.user.id &&
      c.status === PlayerClaimStatus.PENDING,
  );
  if (hasPending) {
    throw new Error(
      'Вече имате чакаща заявка за профил. / You already have a pending claim request.',
    );
  }

  const newClaim: IPlayerClaimRequest = {
    id: `claim-${Date.now()}`,
    requesterId: session.user.id,
    requesterName: session.user.name,
    player: toPlayerSummary(targetPlayer),
    status: PlayerClaimStatus.PENDING,
    reviewedById: null,
    reviewedAt: null,
    createdAt: new Date().toISOString(),
  };

  MOCK_PLAYER_CLAIMS.unshift(newClaim);
  return newClaim;
}

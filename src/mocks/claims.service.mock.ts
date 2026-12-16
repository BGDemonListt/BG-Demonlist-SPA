import { PlayerClaimStatus, type IFetchClaimablePlayersParams, type IFetchMyClaimsParams, type IPageResponse, type IPlayerClaimRequest, type IPlayerLookup } from '../types';
import { getStoredMockSession, setStoredMockSession } from './auth.store.mock';
import { mockDelay } from './delay';
import { MOCK_PLAYERS, toPlayerSummary } from './players.mock';
import { MOCK_PLAYER_CLAIMS, MOCK_USERS } from './users.mock';

const mockPlayerClaimsStore: IPlayerClaimRequest[] = [...MOCK_PLAYER_CLAIMS];

export async function mockFetchClaimablePlayers(
  params: IFetchClaimablePlayersParams = {},
): Promise<IPageResponse<IPlayerLookup>> {
  await mockDelay(150);

  const { name = '', page = 1, size = 20 } = params;
  const query = name.trim().toLowerCase();

  const claimedPlayerIds = new Set(
    MOCK_USERS.map((u) => u.playerId).filter((id): id is string => Boolean(id)),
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
  params: IFetchMyClaimsParams = {},
): Promise<IPageResponse<IPlayerClaimRequest>> {
  await mockDelay(140);

  const { status, page = 1, size = 20 } = params;
  const session = getStoredMockSession();
  const effectiveUserId = userId ?? session?.user.id;
  if (!effectiveUserId) {
    return { content: [], page: 1, size, totalElements: 0, totalPages: 0 };
  }

  const filtered = mockPlayerClaimsStore
    .filter(
      (claim) =>
        claim.requesterId === effectiveUserId &&
        (!status || claim.status === status),
    )
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );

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

export async function mockCreatePlayerClaim(
  playerId: string,
): Promise<IPlayerClaimRequest> {
  await mockDelay(240);

  const session = getStoredMockSession();
  if (!session) {
    throw new Error('You must be signed in to claim a player profile.');
  }

  const targetPlayer = MOCK_PLAYERS.find((p) => p.id === playerId);
  if (!targetPlayer) {
    throw new Error('Selected player was not found.');
  }

  const hasPending = mockPlayerClaimsStore.some(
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

  mockPlayerClaimsStore.unshift(newClaim);
  setStoredMockSession({ ...session, canRequestPlayerClaim: false });
  return newClaim;
}

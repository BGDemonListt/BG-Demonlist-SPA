import {
  PlayerClaimStatus,
  type IPlayerClaimRequest,
  type IPlayerSummary,
  type IProfileUpdateRequest,
  type IPublicUser,
} from '../types';
import { getStoredMockSession, setStoredMockSession } from './auth.mock';
import { mockDelay } from './delay';
import { MOCK_PLAYERS, toPlayerSummary } from './players.mock';
import { REGION_BY_CODE } from './regions.mock';
import { MOCK_PLAYER_CLAIMS, MOCK_USERS } from './users.mock';

const mockPlayerClaimsStore: IPlayerClaimRequest[] = [...MOCK_PLAYER_CLAIMS];

export async function mockUpdateProfile(
  request: IProfileUpdateRequest,
): Promise<IPublicUser> {
  await mockDelay(220);

  const session = getStoredMockSession();
  if (!session) {
    throw new Error('You must be signed in to update your profile.');
  }

  const nextName = request.name?.trim() || session.user.name;
  const nextRegion =
    request.region !== undefined ? request.region : session.user.region;

  const updatedUser: IPublicUser = {
    ...session.user,
    name: nextName,
    region: nextRegion ?? null,
  };

  // Keep matching mock user & player records in sync for seamless UI feedback
  const storedUser = MOCK_USERS.find((u) => u.id === updatedUser.id);
  if (storedUser) {
    storedUser.name = nextName;
    storedUser.region = nextRegion ?? null;
    storedUser.updatedAt = new Date().toISOString();
  }

  if (updatedUser.playerId) {
    const player = MOCK_PLAYERS.find((p) => p.id === updatedUser.playerId);
    if (player) {
      player.name = nextName;
      if (nextRegion) {
        player.region = REGION_BY_CODE[nextRegion];
      }
    }
  }

  setStoredMockSession({
    ...session,
    user: updatedUser,
  });

  return updatedUser;
}

export async function mockFetchUnownedPlayers(): Promise<IPlayerSummary[]> {
  await mockDelay(150);

  const claimedPlayerIds = new Set(
    MOCK_USERS.map((u) => u.playerId).filter((id): id is string => Boolean(id)),
  );

  return MOCK_PLAYERS.filter((p) => !claimedPlayerIds.has(p.id)).map(
    toPlayerSummary,
  );
}

export async function mockFetchMyPlayerClaims(
  userId?: string,
): Promise<IPlayerClaimRequest[]> {
  await mockDelay(140);

  const session = getStoredMockSession();
  const effectiveUserId = userId ?? session?.user.id;
  if (!effectiveUserId) return [];

  return mockPlayerClaimsStore
    .filter((claim) => claim.requesterId === effectiveUserId)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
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
  return newClaim;
}

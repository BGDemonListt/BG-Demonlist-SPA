import {
  PlayerClaimStatus,
  Role,
  type IAdminUser,
  type IPageResponse,
  type IPlayerClaimRequest,
  type IPlayerCreateRequest,
  type IPlayerLookup,
  type IPlayerSummary,
} from '../types';
import {
  buildAuthResponse,
  getStoredMockSession,
  mockUsersStore,
  setStoredMockSession,
} from './auth.store.mock';
import { mockDelay } from './delay';
import { createMockPlayer, MOCK_PLAYERS, toPlayerSummary } from './players.mock';
import { MOCK_PLAYER_CLAIMS } from './users.mock';

export async function mockFetchAdminClaims(params: {
  status?: PlayerClaimStatus | null;
  search?: string;
  page?: number;
  size?: number;
} = {}): Promise<IPageResponse<IPlayerClaimRequest>> {
  await mockDelay(150);
  const { status = null, search = '', page = 1, size = 20 } = params;
  const q = search.trim().toLowerCase();

  const filtered = MOCK_PLAYER_CLAIMS.filter((c) => {
    if (status && c.status !== status) return false;
    if (!q) return true;
    return (
      c.requesterName.toLowerCase().includes(q) ||
      c.player.name.toLowerCase().includes(q)
    );
  });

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

export async function mockDecidePlayerClaim(
  id: string,
  status: typeof PlayerClaimStatus.ACCEPTED | typeof PlayerClaimStatus.REJECTED,
): Promise<IPlayerClaimRequest> {
  await mockDelay(200);
  const target = MOCK_PLAYER_CLAIMS.find((c) => c.id === id);
  if (!target) throw new Error('Claim request not found.');
  target.status = status;
  target.reviewedAt = new Date().toISOString();
  if (status === PlayerClaimStatus.ACCEPTED) {
    const requester = mockUsersStore.find((u) => u.id === target.requesterId);
    if (requester) requester.playerId = target.player.id;
  }
  return { ...target };
}

export async function mockFetchPlayerLookup(params: {
  name?: string;
  unownedOnly?: boolean;
  page?: number;
  size?: number;
} = {}): Promise<IPageResponse<IPlayerLookup>> {
  await mockDelay(140);
  const { name = '', unownedOnly = false, page = 1, size = 20 } = params;
  const q = name.trim().toLowerCase();
  const ownedIds = new Set(
    mockUsersStore.map((u) => u.playerId).filter((id): id is string => Boolean(id)),
  );

  const filtered: IPlayerLookup[] = MOCK_PLAYERS.filter((p) => {
    if (unownedOnly && ownedIds.has(p.id)) return false;
    return !q || p.name.toLowerCase().includes(q);
  }).map((p) => ({
    ...toPlayerSummary(p),
    region: p.region ?? null,
    owned: ownedIds.has(p.id),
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

export async function mockCreateUnownedPlayer(
  request: IPlayerCreateRequest,
): Promise<IPlayerSummary> {
  await mockDelay(200);
  return toPlayerSummary(createMockPlayer(request));
}

export async function mockFetchAdminUsers(params: {
  search?: string;
  role?: Role | null;
  enabled?: boolean | null;
  page?: number;
  size?: number;
} = {}): Promise<IPageResponse<IAdminUser>> {
  await mockDelay(150);
  const { search = '', role = null, enabled = null, page = 1, size = 20 } = params;
  const q = search.trim().toLowerCase();

  const filtered = mockUsersStore.filter((u) => {
    if (role && u.role !== role) return false;
    if (enabled !== null && u.enabled !== enabled) return false;
    if (!q) return true;
    return (
      u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    );
  });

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

export async function mockUpdateAdminUser(
  id: string,
  payload: Pick<IAdminUser, 'name' | 'email' | 'enabled'>,
): Promise<IAdminUser> {
  await mockDelay(180);
  const target = mockUsersStore.find((u) => u.id === id);
  if (!target) throw new Error('User not found.');
  if (target.role === Role.SUPER_ADMIN) throw new Error('Access denied.');
  Object.assign(target, {
    ...payload,
    updatedAt: new Date().toISOString(),
  });
  return { ...target };
}

export async function mockUpdateUserRole(id: string, role: Role): Promise<void> {
  await mockDelay(180);
  if (getStoredMockSession()?.user.role !== Role.SUPER_ADMIN
      || (role !== Role.ADMIN && role !== Role.USER)) {
    throw new Error('Access denied.');
  }
  const target = mockUsersStore.find((user) => user.id === id);
  if (!target) throw new Error('User not found.');
  if (target.role === Role.SUPER_ADMIN) throw new Error('Access denied.');

  target.role = role;
  target.updatedAt = new Date().toISOString();
}

export async function mockAssignPlayerToUser(
  userId: string,
  playerId: string,
): Promise<void> {
  await mockDelay(180);
  const target = mockUsersStore.find((u) => u.id === userId);
  if (!target) throw new Error('User not found.');
  target.playerId = playerId;
  target.updatedAt = new Date().toISOString();
  const session = getStoredMockSession();
  if (session?.user.id === userId) {
    setStoredMockSession(buildAuthResponse(target));
  }
}

export async function mockUnlinkPlayerFromUser(userId: string): Promise<void> {
  await mockDelay(180);
  const target = mockUsersStore.find((u) => u.id === userId);
  if (!target) throw new Error('User not found.');
  target.playerId = null;
  target.updatedAt = new Date().toISOString();
  const session = getStoredMockSession();
  if (session?.user.id === userId) {
    setStoredMockSession({
      ...buildAuthResponse(target),
      canRequestPlayerClaim: true,
    });
  }
}

export async function mockDeleteUser(userId: string): Promise<void> {
  await mockDelay(180);
  const target = mockUsersStore.find((u) => u.id === userId);
  if (target?.role === Role.SUPER_ADMIN) throw new Error('Access denied.');
  if (target) {
    target.deletedAt = target.deletedAt ? null : new Date().toISOString();
  }
}

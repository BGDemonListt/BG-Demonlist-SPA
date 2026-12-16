import type { IProfileUpdateRequest, IPublicUser } from '../types';
import { getStoredMockSession, setStoredMockSession } from './auth.store.mock';
import { mockDelay } from './delay';
import { MOCK_PLAYERS } from './players.mock';
import { REGION_BY_CODE } from './regions.mock';
import { MOCK_USERS } from './users.mock';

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
    request.region !== undefined
      ? REGION_BY_CODE[request.region]
      : (session.user.region ?? null);

  const updatedUser: IPublicUser = {
    ...session.user,
    name: nextName,
    region: nextRegion,
  };

  const storedUser = MOCK_USERS.find((u) => u.id === updatedUser.id);
  if (storedUser) {
    storedUser.name = nextName;
    storedUser.region = nextRegion;
    storedUser.updatedAt = new Date().toISOString();
  }

  if (updatedUser.playerId) {
    const player = MOCK_PLAYERS.find((p) => p.id === updatedUser.playerId);
    if (player) {
      player.name = nextName;
      if (nextRegion) {
        player.region = nextRegion;
      }
    }
  }

  setStoredMockSession({
    ...session,
    user: updatedUser,
  });

  return updatedUser;
}

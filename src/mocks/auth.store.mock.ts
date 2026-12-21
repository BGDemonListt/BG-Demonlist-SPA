import { MOCK_AUTH_STORAGE_KEY } from '../constants';
import type { IAdminUser, IAuthenticationResponse, IPublicUser } from '../types';
import { mockRecordsStore } from './records.mock';
import { MOCK_USERS } from './users.mock';

export const mockUsersStore: IAdminUser[] = [...MOCK_USERS];

function toPublicUser(user: IAdminUser): IPublicUser {
  return {
    id: user.id,
    playerId: user.playerId,
    name: user.name,
    points: user.points,
    email: user.email,
    role: user.role,
    region: user.region ?? null,
    discord: user.discord,
  };
}

export function buildAuthResponse(user: IAdminUser): IAuthenticationResponse {
  return {
    user: toPublicUser(user),
    canRequestPlayerClaim: !user.playerId || (user.points === 0
      && !mockRecordsStore.some((record) => record.holder.id === user.playerId)),
  };
}

export function getStoredMockSession(): IAuthenticationResponse | null {
  try {
    const raw = window.localStorage.getItem(MOCK_AUTH_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as IAuthenticationResponse;
  } catch {
    return null;
  }
}

export function setStoredMockSession(
  session: IAuthenticationResponse | null,
): void {
  try {
    if (!session) {
      window.localStorage.removeItem(MOCK_AUTH_STORAGE_KEY);
    } else {
      window.localStorage.setItem(MOCK_AUTH_STORAGE_KEY, JSON.stringify(session));
    }
  } catch {
    // Ignore storage quota / SSR errors
  }
}

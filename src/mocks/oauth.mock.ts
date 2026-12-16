import type { IAuthenticationResponse, IPublicUser } from '../types';
import { mockDelay } from './delay';
import { buildAuthResponse, getStoredMockSession, setStoredMockSession, mockUsersStore } from './auth.store.mock';

export async function mockAuthenticateGoogle(
  code: string,
): Promise<IAuthenticationResponse> {
  await mockDelay(350);
  if (!code.trim()) {
    throw new Error('Missing Google authorization code.');
  }
  const googleUser = mockUsersStore[1] ?? mockUsersStore[0];
  const session = buildAuthResponse(googleUser);
  setStoredMockSession(session);
  return session;
}

export async function mockLinkDiscord(
  code: string,
  state: string,
): Promise<IPublicUser> {
  await mockDelay(350);
  if (!code.trim() || !state.trim()) {
    throw new Error('Invalid Discord link callback parameters.');
  }
  const session = getStoredMockSession();
  if (!session) {
    throw new Error('You must be signed in to link a Discord account.');
  }

  const updatedUser: IPublicUser = {
    ...session.user,
    discord: {
      id: '987654321098765432',
      username: `${session.user.name}#gd`,
      avatarUrl: null,
      linkedAt: new Date().toISOString(),
    },
  };

  setStoredMockSession({ ...session, user: updatedUser });
  return updatedUser;
}

export async function mockUnlinkDiscord(): Promise<IPublicUser> {
  await mockDelay(200);
  const session = getStoredMockSession();
  if (!session) {
    throw new Error('You must be signed in.');
  }

  const updatedUser: IPublicUser = {
    ...session.user,
    discord: null,
  };

  setStoredMockSession({ ...session, user: updatedUser });
  return updatedUser;
}

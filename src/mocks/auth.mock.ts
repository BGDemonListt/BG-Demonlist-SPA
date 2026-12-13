import { MOCK_AUTH_STORAGE_KEY } from '../constants';
import {
  AuthProviderType,
  Role,
  type IAdminUser,
  type IAuthenticationResponse,
  type ILoginRequest,
  type IPublicUser,
  type IRegisterRequest,
} from '../types';
import { mockDelay } from './delay';
import { MOCK_USERS } from './users.mock';

const mockUsersStore: IAdminUser[] = [...MOCK_USERS];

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

function buildAuthResponse(user: IAdminUser): IAuthenticationResponse {
  return {
    user: toPublicUser(user),
    canRequestPlayerClaim: user.points === 0,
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

export async function mockFetchMe(): Promise<IAuthenticationResponse | null> {
  await mockDelay(120);
  return getStoredMockSession();
}

export async function mockLogin(
  request: ILoginRequest,
): Promise<IAuthenticationResponse> {
  await mockDelay(250);
  const emailLower = request.email.trim().toLowerCase();
  const found = mockUsersStore.find(
    (u) => u.email.toLowerCase() === emailLower && !u.deletedAt,
  );

  if (!found) {
    throw new Error('Невалиден имейл или парола. / Invalid email or password.');
  }

  if (!found.enabled) {
    throw new Error(
      'Акаунтът не е потвърден. Провери имейла си. / Account not confirmed yet.',
    );
  }

  const session = buildAuthResponse(found);
  setStoredMockSession(session);
  return session;
}

export async function mockRegister(
  request: IRegisterRequest,
): Promise<IAuthenticationResponse> {
  await mockDelay(300);
  const emailLower = request.email.trim().toLowerCase();
  const exists = mockUsersStore.some(
    (u) => u.email.toLowerCase() === emailLower,
  );

  if (exists) {
    throw new Error(
      'Вече съществува акаунт с този имейл. / An account with this email already exists.',
    );
  }

  const now = new Date().toISOString();
  const newUser: IAdminUser = {
    id: `user-${Date.now()}`,
    playerId: null,
    name: request.name.trim(),
    points: 0,
    email: emailLower,
    role: Role.USER,
    region: null,
    discord: null,
    enabled: true,
    provider: AuthProviderType.LOCAL,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };

  mockUsersStore.push(newUser);
  return buildAuthResponse(newUser);
}

export async function mockLogout(): Promise<void> {
  await mockDelay(100);
  setStoredMockSession(null);
}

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

export async function mockForgotPassword(email: string): Promise<string> {
  await mockDelay(250);
  if (!email.trim()) {
    throw new Error('Email is required.');
  }
  return 'Password reset link sent to your email!';
}

export async function mockResetPassword(
  token: string,
  newPassword: string,
): Promise<string> {
  await mockDelay(250);
  if (!token.trim() || newPassword.length < 6) {
    throw new Error('Invalid reset token or password.');
  }
  return 'Password reset successfully';
}

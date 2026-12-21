import { AuthProviderType, Role, type IAdminUser, type IAuthenticationResponse, type ILoginRequest, type IRegisterRequest, type IRegistrationResponse } from '../types';
import { mockDelay } from './delay';
import { buildAuthResponse, getStoredMockSession, setStoredMockSession, mockUsersStore } from './auth.store.mock';
export { getStoredMockSession, setStoredMockSession } from './auth.store.mock';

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
): Promise<IRegistrationResponse> {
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
  return { confirmationRequired: false };
}

export async function mockLogout(): Promise<void> {
  await mockDelay(100);
  setStoredMockSession(null);
}

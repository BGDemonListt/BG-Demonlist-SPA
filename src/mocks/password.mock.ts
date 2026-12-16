import type { IChangePasswordRequest } from '../types';
import { mockDelay } from './delay';
import { setStoredMockSession } from './auth.store.mock';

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

export async function mockChangePassword(
  data: IChangePasswordRequest,
): Promise<void> {
  await mockDelay(250);
  if (!data.currentPassword || data.newPassword.length < 8) {
    throw new Error('Invalid current or new password.');
  }
  setStoredMockSession(null);
}

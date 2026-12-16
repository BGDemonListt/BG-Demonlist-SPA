import { isAxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';
import { axiosInstance } from './axios';
import { queryClient } from './queryClient';
import { clearSession } from './session';

export type RetryableRequestConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
  disableErrorLogging?: boolean;
};

const SKIP_REFRESH_PATHS = [
  '/api/v1/auth/authenticate',
  '/api/v1/auth/register',
  '/api/v1/auth/refresh-token',
  '/api/v1/auth/logout',
  '/api/v1/auth/forgot-password',
  '/api/v1/auth/password-reset',
  '/api/v1/oauth2/authenticate/google',
];

let refreshRequest: Promise<void> | null = null;

export function shouldAttemptTokenRefresh(
  status: number | undefined,
  config: RetryableRequestConfig | undefined,
): boolean {
  if (status !== 401 || !config || config._retry) {
    return false;
  }
  const url = config.url ?? '';
  return !SKIP_REFRESH_PATHS.some((path) => url.includes(path));
}

export async function refreshTokenAndRetry(
  originalRequest: RetryableRequestConfig,
): Promise<AxiosResponse> {
  originalRequest._retry = true;
  if (!refreshRequest) {
    refreshRequest = axiosInstance
      .post('/api/v1/auth/refresh-token', null, { disableErrorLogging: true })
      .then(() => undefined)
      .catch((error: unknown) => {
        if (isAxiosError(error) && error.response?.status === 401) {
          clearSession(queryClient);
        }
        throw error;
      })
      .finally(() => {
        refreshRequest = null;
      });
  }
  await refreshRequest;
  return axiosInstance(originalRequest);
}

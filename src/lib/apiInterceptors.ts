import type { AxiosError, AxiosResponse } from 'axios';
import { axiosInstance } from './axios';
import { refreshTokenAndRetry, shouldAttemptTokenRefresh } from './tokenRefresh';
import { clearSession } from './session';
import { queryClient } from './queryClient';
import { extractApiErrorMessage, markErrorToasted } from '../utils';

export function installApiInterceptors(notifyError: (message: string) => void) {
  const id = axiosInstance.interceptors.response.use(
    (response: AxiosResponse) => response,
    async (error: AxiosError) => {
      const request = error.config;
      if (request && shouldAttemptTokenRefresh(error.response?.status, request)) {
        return refreshTokenAndRetry(request);
      }
      if (request?._retry && error.response?.status === 401) clearSession(queryClient);
      if (!request?.disableErrorLogging) {
        markErrorToasted(error);
        notifyError(extractApiErrorMessage(error));
      }
      throw error;
    },
  );
  return () => axiosInstance.interceptors.response.eject(id);
}

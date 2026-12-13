import type { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { useEffect, type PropsWithChildren } from 'react';
import { useToastNotification } from '../../hooks/useToastNotification';
import { axiosInstance } from '../../lib/axios';
import { extractApiErrorMessage, markErrorToasted } from '../../utils';

let isRefreshing = false;
let refreshQueue: Array<{
  resolve: () => void;
  reject: (err: unknown) => void;
}> = [];

function flushRefreshQueue(error: unknown = null) {
  refreshQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error);
    } else {
      resolve();
    }
  });
  refreshQueue = [];
}

const SKIP_REFRESH_PATHS = [
  '/api/v1/auth/authenticate',
  '/api/v1/auth/register',
  '/api/v1/auth/refresh-token',
  '/api/v1/auth/logout',
];

function AxiosInterceptor({ children }: PropsWithChildren) {
  const { emitToast } = useToastNotification();

  useEffect(() => {
    const resInterceptor = (response: AxiosResponse) => response;

    const errInterceptor = async (error: AxiosError) => {
      const originalRequest = error.config as
        | (InternalAxiosRequestConfig & {
            _retry?: boolean;
            disableErrorLogging?: boolean;
          })
        | undefined;

      const status = error.response?.status;
      const requestUrl = originalRequest?.url ?? '';
      const shouldAttemptRefresh =
        status === 401 &&
        originalRequest &&
        !originalRequest._retry &&
        !SKIP_REFRESH_PATHS.some((path) => requestUrl.includes(path));

      if (shouldAttemptRefresh) {
        if (isRefreshing) {
          return new Promise<AxiosResponse>((resolve, reject) => {
            refreshQueue.push({
              resolve: () => resolve(axiosInstance(originalRequest)),
              reject,
            });
          });
        }

        originalRequest._retry = true;
        isRefreshing = true;

        try {
          await axiosInstance.post(
            '/api/v1/auth/refresh-token',
            {},
            { disableErrorLogging: true },
          );
          flushRefreshQueue();
          return axiosInstance(originalRequest);
        } catch (refreshError) {
          flushRefreshQueue(refreshError);
          return Promise.reject(refreshError);
        } finally {
          isRefreshing = false;
        }
      }

      const disableErrorLogging = originalRequest?.disableErrorLogging;
      if (!disableErrorLogging && error.response) {
        const message = extractApiErrorMessage(error);
        markErrorToasted(error);
        emitToast(message, 'error');
      }

      return Promise.reject(error);
    };

    const axiosResInterceptor = axiosInstance.interceptors.response.use(
      resInterceptor,
      errInterceptor,
    );

    return () => {
      axiosInstance.interceptors.response.eject(axiosResInterceptor);
    };
  }, [emitToast]);

  return children;
}

export default AxiosInterceptor;

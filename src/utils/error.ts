import type { AxiosError } from 'axios';
import type { IExceptionResponse } from '../types';

export function extractApiErrorMessage(
  error: unknown,
  fallback = 'Something went wrong. Please try again.',
): string {
  if (!error) return fallback;

  if (typeof error === 'string') return error;

  const axiosError = error as AxiosError<IExceptionResponse | string[] | string>;
  const data = axiosError.response?.data;

  if (data) {
    if (typeof data === 'string') return data;
    if (Array.isArray(data)) return data.filter(Boolean).join('\n') || fallback;
    if (typeof data === 'object' && 'message' in data && data.message) {
      return data.message;
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}

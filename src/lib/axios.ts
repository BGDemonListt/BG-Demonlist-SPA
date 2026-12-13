import axios from 'axios';
import { BASE_API_URL } from '../constants';

declare module 'axios' {
  export interface AxiosRequestConfig {
    disableErrorLogging?: boolean;
    _retry?: boolean;
  }
}

export const axiosInstance = axios.create({
  baseURL: BASE_API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

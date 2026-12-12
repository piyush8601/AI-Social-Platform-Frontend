import axios, { AxiosError } from 'axios';
import { ENV } from '../config/env';

export interface ApiError { 
  message: string; 
  status?: number; 
}

const api = axios.create({
  baseURL: ENV.API_BASE_URL || 'http://localhost:3000/api/v1',
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
});

api.interceptors.response.use((response) => response, (error: AxiosError<{ message?: string | string[]; error?: string }>) => {
  const payload = error.response?.data;
  const message = Array.isArray(payload?.message) ? payload.message.join(' · ') : payload?.message || payload?.error || error.message || 'Something went wrong';
  return Promise.reject({ message, status: error.response?.status } satisfies ApiError);
});

export function getApiError(error: unknown): string {
  return typeof error === 'object' && error !== null && 'message' in error ? String((error as ApiError).message) : 'Something went wrong. Please try again.';
}

export default api;

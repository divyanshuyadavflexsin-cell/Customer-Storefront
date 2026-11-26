import axios, { AxiosError, type AxiosRequestConfig } from 'axios';
import { env } from '@/config/env';
import { COOKIE_KEYS } from '@/config/storage-keys';
import { appCookies } from '@/lib/cookies';
import { toLanguage } from '@/i18n/config';
import { ApiError, GENERIC_ERROR_MESSAGE, type ApiResponse } from './types';

/** Panama. The API expects 1 for India and 2 for everyone else. */
const DEFAULT_COUNTRY_ID = 2;

let resolveCountryId: () => number = () => DEFAULT_COUNTRY_ID;
const unauthorizedListeners = new Set<() => void>();

/** Lets the location feature supply the `country-id` header. */
export function setCountryIdResolver(resolver: () => number) {
  resolveCountryId = resolver;
}

/** Called when the API rejects the current token (HTTP 401). Returns an unsubscribe fn. */
export function onUnauthorized(listener: () => void) {
  unauthorizedListeners.add(listener);
  return () => {
    unauthorizedListeners.delete(listener);
  };
}

/**
 * Query params are serialised the way the Angular RequestService did:
 * arrays/objects as JSON, null/undefined dropped.
 */
function serializeParams(params: Record<string, unknown>) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) continue;
    search.append(key, typeof value === 'object' ? JSON.stringify(value) : String(value));
  }
  return search.toString();
}

// No default Content-Type: axios sends objects as JSON, and leaves FormData to the browser so it adds the multipart boundary.
const http = axios.create({
  baseURL: env.apiUrl,
  paramsSerializer: { serialize: serializeParams },
});

// Replaces the Angular AuthInterceptor + the per-method language_code handling.
http.interceptors.request.use((config) => {
  config.params = {
    language_code: toLanguage(appCookies.get(COOKIE_KEYS.language)),
    ...config.params,
  };

  config.headers.set('country-id', String(resolveCountryId()));

  const token = appCookies.get(COOKIE_KEYS.token);
  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`);
  }

  return config;
});

http.interceptors.response.use(undefined, (error: AxiosError<Partial<ApiResponse>>) => {
  const httpStatus = error.response?.status;

  if (httpStatus === 401 && appCookies.get(COOKIE_KEYS.token)) {
    unauthorizedListeners.forEach((listener) => listener());
  }

  const message = error.response?.data?.message || (error.response ? GENERIC_ERROR_MESSAGE : 'Unable to reach the server. Check your connection.');

  return Promise.reject(new ApiError(message, { httpStatus, payload: error.response?.data }));
});

async function request<T>(config: AxiosRequestConfig): Promise<T> {
  const { data } = await http.request<T>(config);

  // The API reports most business failures as 200 + `status: false`.
  const envelope = data as Partial<ApiResponse> | undefined;
  if (envelope && typeof envelope === 'object' && envelope.status === false) {
    throw new ApiError(envelope.message || GENERIC_ERROR_MESSAGE, { payload: data });
  }

  return data;
}

type Params = Record<string, unknown>;

/**
 * Typed API helpers. Each resolves with the full response body and rejects
 * with an `ApiError` on network errors, non-2xx and `status: false`.
 */
export const api = {
  get: <T = ApiResponse>(url: string, params?: Params) => request<T>({ method: 'GET', url, params }),

  /** `body` is sent as JSON, or as multipart when it is a FormData. */
  post: <T = ApiResponse>(url: string, body?: unknown, params?: Params) => request<T>({ method: 'POST', url, data: body, params }),

  put: <T = ApiResponse>(url: string, body?: unknown, params?: Params) => request<T>({ method: 'PUT', url, data: body, params }),

  delete: <T = ApiResponse>(url: string, params?: Params) => request<T>({ method: 'DELETE', url, params }),
};

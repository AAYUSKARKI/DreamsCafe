import { type UseQueryOptions, type UseMutationOptions } from '@tanstack/react-query';
import { queryClient, queryKeys } from '../lib/queryClient';
import { authStorage } from './useAuth';
import {
  ApiError,
  NetworkError,
  TimeoutError,
  isApiError,
  getErrorMessage,
} from '../lib/errorHandler';
import { refreshAccessToken, authStorage } from './useAuth';
import { refreshAccessToken, authStorage } from './useAuth';

/**
 * API configuration
 */
const API_CONFIG = {
  baseUrl: import.meta.env.VITE_API_URL || '/api',
  timeout: 30000,
  defaultHeaders: {
    'Content-Type': 'application/json',
  },
};

let refreshPromise: Promise<boolean> | null = null;

async function handleUnauthorized(): Promise<boolean> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    try {
      const result = await refreshAccessToken();
      return !!result;
    } catch {
      return false;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

function normalizeHeaders(
  baseHeaders: Record<string, string>,
  overrideHeaders?: HeadersInit,
  body?: BodyInit | null
): Record<string, string> {
  const headers: Record<string, string> = { ...baseHeaders };

  if (body instanceof FormData || body instanceof URLSearchParams || body instanceof Blob) {
    delete headers['Content-Type'];
  }

  if (overrideHeaders) {
    const entries =
      overrideHeaders instanceof Headers
        ? Array.from(overrideHeaders.entries())
        : Array.isArray(overrideHeaders)
          ? overrideHeaders
          : Object.entries(overrideHeaders);

    for (const [key, value] of entries) {
      if (value === undefined) continue;
      // Remove any existing header with matching case-insensitive key so overrides win cleanly
      for (const existingKey of Object.keys(headers)) {
        if (existingKey.toLowerCase() === key.toLowerCase()) {
          delete headers[existingKey];
        }
      }
      headers[key] = value;
    }
  }

  return headers;
}

function hasAuthorizationHeader(headers: Record<string, string>): boolean {
  return Object.keys(headers).some((key) => key.toLowerCase() === 'authorization');
}

function serializeBody(data: unknown): {
  body: BodyInit | undefined;
  isFormData: boolean;
} {
  if (data === undefined || data === null) {
    return { body: undefined, isFormData: false };
  }

  if (data instanceof FormData) {
    return { body: data, isFormData: true };
  }

  if (
    data instanceof Blob ||
    data instanceof URLSearchParams ||
    data instanceof ArrayBuffer ||
    ArrayBuffer.isView(data) ||
    typeof data === 'string'
  ) {
    return { body: data as BodyInit, isFormData: false };
  }

  return { body: JSON.stringify(data), isFormData: false };
}

async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {},
  retryCount = 0
): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.timeout);
  const isAuthRequest = endpoint.includes('/users/') || endpoint.includes('/orders/');
  const isAuthRequest = endpoint.includes('/users/') || endpoint.includes('/orders/');

  try {
    const headers = normalizeHeaders(
      API_CONFIG.defaultHeaders,
      options.headers,
      options.body
    );

    const accessToken = authStorage.getAccessToken();
    if (accessToken && !hasAuthorizationHeader(headers)) {
      headers['Authorization'] = `Bearer ${accessToken}`;
    }

    let response = await fetch(`${API_CONFIG.baseUrl}${endpoint}`, {
      ...options,
      signal: controller.signal,
      headers,
    });

    if (response.status === 401 && isAuthRequest) {
      const refreshSuccess = await handleUnauthorized();

      if (refreshSuccess) {
        const newToken = authStorage.getAccessToken();
        if (newToken) {
          headers['Authorization'] = `Bearer ${newToken}`;
          response = await fetch(`${API_CONFIG.baseUrl}${endpoint}`, {
            ...options,
            signal: controller.signal,
            headers,
          });
        }
      } else {
        authStorage.clearAuth();
        throw await ApiError.fromResponse(response);
      }
    }

    if (!response.ok) {
      throw await ApiError.fromResponse(response);
    }

    if (response.status === 204 || response.status === 205) {
      return null as T;
    }

    const contentType = response.headers.get('content-type');
    if (contentType?.includes('application/json') || contentType?.includes('+json')) {
      const text = await response.text();
      return (text ? JSON.parse(text) : null) as T;
    }

    return null as T;
  } catch (error) {
    if (isApiError(error)) {
      throw error;
    }

    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new TimeoutError();
    }

    if (error instanceof Error && error.name === 'AbortError') {
      throw new TimeoutError();
    }

    if (error instanceof TypeError && error.message.toLowerCase().includes('fetch')) {
      throw new NetworkError();
    }

    throw ApiError.fromError(error);
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * API Methods
 */
export const api = {
  get: <T>(endpoint: string, options?: RequestInit) =>
    fetchApi<T>(endpoint, { ...options, method: 'GET' }),

  post: <T>(endpoint: string, data?: unknown, options?: RequestInit) => {
    const { body } = serializeBody(data);
    return fetchApi<T>(endpoint, {
      ...options,
      method: 'POST',
      body,
    });
  },

  put: <T>(endpoint: string, data?: unknown, options?: RequestInit) => {
    const { body } = serializeBody(data);
    return fetchApi<T>(endpoint, {
      ...options,
      method: 'PUT',
      body,
    });
  },

  patch: <T>(endpoint: string, data?: unknown, options?: RequestInit) => {
    const { body } = serializeBody(data);
    return fetchApi<T>(endpoint, {
      ...options,
      method: 'PATCH',
      body,
    });
  },

  delete: <T>(endpoint: string, options?: RequestInit) =>
    fetchApi<T>(endpoint, { ...options, method: 'DELETE' }),
};

/**
 * Type-safe query options factory
 */
export function createQueryOptions<TQueryFnData, TError = ApiError>(
  options: Omit<
    UseQueryOptions<TQueryFnData, TError>,
    'queryKey' | 'queryFn'
  >
) {
  return options;
}

/**
 * Type-safe mutation options factory
 */
export function createMutationOptions<TData, TVariables, TError = ApiError>(
  options: Omit<
    UseMutationOptions<TData, TError, TVariables>,
    'mutationFn'
  >
) {
  return options;
}

/**
 * Get the query client instance
 */
export function getQueryClient() {
  return queryClient;
}

/**
 * Invalidate queries by key pattern
 */
export function invalidateQueries(pattern: readonly unknown[]) {
  return queryClient.invalidateQueries({ queryKey: pattern });
}

/**
 * Prefetch data into cache
 */
export async function prefetchQuery<T>(
  queryKey: readonly unknown[],
  queryFn: () => Promise<T>
) {
  return queryClient.prefetchQuery({
    queryKey,
    queryFn,
  });
}

/**
 * Set query data directly
 */
export function setQueryData<T>(
  queryKey: readonly unknown[],
  data: T
) {
  return queryClient.setQueryData(queryKey, data);
}

/**
 * Get cached query data
 */
export function getQueryData<T>(queryKey: readonly unknown[]) {
  return queryClient.getQueryData<T>(queryKey);
}

/**
 * Clear all query cache
 */
export function clearQueryCache() {
  return queryClient.clear();
}

export { getErrorMessage, isApiError, ApiError, NetworkError, TimeoutError };
export { queryKeys };
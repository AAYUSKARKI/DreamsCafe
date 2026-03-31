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

/**
 * API configuration
 */
const API_CONFIG = {
  baseUrl: import.meta.env.VITE_API_URL || '/api',
  timeout: 30000,
  headers: {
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

async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {},
  retryCount = 0
): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.timeout);
  const isAuthRequest = endpoint.includes('/users/') || endpoint.includes('/orders/');

  try {
    const accessToken = authStorage.getAccessToken();
    const headers: Record<string, string> = {
      ...API_CONFIG.headers,
      ...(options.headers as Record<string, string> || {}),
    };
    
    if (accessToken && !headers['Authorization']) {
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

    const contentType = response.headers.get('content-type');
    if (contentType?.includes('application/json')) {
      return response.json();
    }

    return null as T;
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new TimeoutError();
    }

    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new NetworkError();
    }

    if (isApiError(error)) {
      throw error;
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

  post: <T>(endpoint: string, data?: unknown, options?: RequestInit) =>
    fetchApi<T>(endpoint, {
      ...options,
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    }),

  put: <T>(endpoint: string, data?: unknown, options?: RequestInit) =>
    fetchApi<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    }),

  patch: <T>(endpoint: string, data?: unknown, options?: RequestInit) =>
    fetchApi<T>(endpoint, {
      ...options,
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    }),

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

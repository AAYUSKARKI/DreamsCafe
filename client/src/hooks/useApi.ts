import { type UseQueryOptions, type UseMutationOptions } from '@tanstack/react-query';
import { queryClient, queryKeys } from '../lib/queryClient';
import {
  ApiError,
  NetworkError,
  TimeoutError,
  isApiError,
  getErrorMessage,
} from '../lib/errorHandler';

/**
 * API configuration
 */
const API_CONFIG = {
  baseUrl: import.meta.env.VITE_API_URL || '/api',
  timeout: 30000, // 30 seconds
  headers: {
    'Content-Type': 'application/json',
  },
};

/**
 * Generic fetch function with error handling
 */
async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.timeout);

  try {
    const response = await fetch(`${API_CONFIG.baseUrl}${endpoint}`, {
      ...options,
      signal: controller.signal,
      headers: {
        ...API_CONFIG.headers,
        ...options.headers,
      },
    });

    if (!response.ok) {
      throw await ApiError.fromResponse(response);
    }

    // Handle empty responses
    const contentType = response.headers.get('content-type');
    if (contentType?.includes('application/json')) {
      return response.json();
    }

    return null as T;
  } catch (error) {
    // Handle abort errors (timeout)
    if (error instanceof Error && error.name === 'AbortError') {
      throw new TimeoutError();
    }

    // Handle network errors
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new NetworkError();
    }

    // Re-throw API errors
    if (isApiError(error)) {
      throw error;
    }

    // Wrap unknown errors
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

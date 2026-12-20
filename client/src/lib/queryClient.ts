import { QueryClient, type QueryClientConfig } from '@tanstack/react-query';
import { isApiError } from './errorHandler';

const NON_RETRYABLE_STATUS_CODES = new Set([401, 403, 404]);

/**
 * Default query configuration options
 * These options will be applied to all queries by default
 */
const defaultQueryConfig: QueryClientConfig = {
  defaultOptions: {
    queries: {
      /**
       * Time in milliseconds after which stale data is considered fresh.
       * Set to 5 minutes for balance between data freshness and reduced refetches
       */
      staleTime: 5 * 60 * 1000,

      /**
       * Time in milliseconds after which unused queries are garbage collected.
       * Set to 10 minutes for optimal memory management
       */
      gcTime: 10 * 60 * 1000,

      /**
       * Skip retries on 401, 403, and 404 API errors; otherwise retry up to 3 times
       */
      retry: (failureCount, error) => {
        if (isApiError(error) && NON_RETRYABLE_STATUS_CODES.has(error.statusCode)) {
          return false;
        }
        return failureCount < 3;
      },

      /**
       * Delay between retries in milliseconds
       */
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),

      /**
       * Do not refetch on mount if cached data is still within staleTime
       */
      refetchOnMount: false,

      /**
       * If true, queries will refetch in the background when window regains focus.
       * Useful for real-time data but can be disabled for static data
       */
      refetchOnWindowFocus: false,

      /**
       * If true, queries will refetch at regular intervals.
       * Set to false to disable; can be overridden per query
       */
      refetchInterval: false,

      /**
       * Throw errors on query failure. When false, errors are caught and stored in the query.
       * Keeping false allows manual error handling via useQuery's error state
       */
      throwOnError: false,
      
      /**
       * Enable structural sharing to preserve referential equality
       * for unchanged portions of query data
       */
      structuralSharing: true,
    },
    mutations: {
      /**
       * Number of retry attempts when a mutation fails.
       * Typically lower than queries since mutations often involve user actions
       */
      retry: 1,

      /**
       * Throw errors on mutation failure
       */
      throwOnError: false,
      
      /**
       * Default retry delay for mutations
       */
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    },
  },
};

/**
 * Creates a new QueryClient instance with default configuration
 * @returns Configured QueryClient instance
 */
export const createQueryClient = () => new QueryClient(defaultQueryConfig);

/**
 * Default query client instance
 * Use this for most cases; create a new instance if you need different defaults
 */
export const queryClient = createQueryClient();

/**
 * Query keys for type-safe cache management
 * Organize keys by feature/domain for better maintainability
 */
export const queryKeys = {
  // User-related queries
  user: {
    all: ['user'] as const,
    profile: () => [...queryKeys.user.all, 'profile'] as const,
    session: () => [...queryKeys.user.all, 'session'] as const,
  },

  // Category queries
  categories: {
    all: ['categories'] as const,
    list: () => [...queryKeys.categories.all, 'list'] as const,
    detail: (id: string) => [...queryKeys.categories.all, 'detail', id] as const,
  },

  // Menu Item queries
  menuItems: {
    all: ['menuItems'] as const,
    list: (filters?: string) => [...queryKeys.menuItems.all, 'list', filters] as const,
    detail: (id: string) => [...queryKeys.menuItems.all, 'detail', id] as const,
    byCategory: (categoryId: string) => [...queryKeys.menuItems.all, 'category', categoryId] as const,
  },

  // Order queries
  orders: {
    all: ['orders'] as const,
    list: (filters?: string) => [...queryKeys.orders.all, 'list', filters] as const,
    detail: (id: string) => [...queryKeys.orders.all, 'detail', id] as const,
    myOrders: () => [...queryKeys.orders.all, 'myOrders'] as const,
    track: (id: string) => [...queryKeys.orders.all, 'track', id] as const,
  },

  // Cart-related queries
  cart: {
    all: ['cart'] as const,
    items: () => [...queryKeys.cart.all, 'items'] as const,
    total: () => [...queryKeys.cart.all, 'total'] as const,
  },

  // Generic utility keys
  utils: {
    validation: (key: string) => ['validation', key] as const,
  },
};

export default queryClient;
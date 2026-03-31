// API hooks and utilities
export {
  api,
  queryKeys,
  getQueryClient,
  invalidateQueries,
  prefetchQuery,
  setQueryData,
  getQueryData,
  clearQueryCache,
  getErrorMessage,
  isApiError,
  ApiError,
  NetworkError,
  TimeoutError,
  createQueryOptions,
  createMutationOptions,
} from './useApi';

// Performance optimization hooks
export {
  useDebounce,
  useDebouncedCallback,
  useThrottle,
  useThrottledCallback,
  useIntersectionObserver,
  useLazyLoad,
  usePrefetchOnHover,
} from './usePerformance';

// Prefetching hooks
export { usePrefetchMenuItems } from './usePrefetch';

// Auth hooks and utilities
export {
  useRegister,
  useLogin,
  useLogout,
  useCurrentUser,
  useIsAuthenticated,
  useUser,
  authStorage,
  refreshAccessToken,
  useForgotPassword,
  useResetPassword,
  useChangePassword,
  type UserResponse,
  type LoginResponse,
  type AuthResponse,
  type RegisterResponse,
  type ForgotPasswordResponse,
  type ResetPasswordResponse,
  type ChangePasswordResponse,
} from './useAuth';

// Category hooks
export {
  useCategories,
  useCategory,
  useCreateCategory,
  useUpdateCategory,
  useToggleCategory,
  useDeleteCategory,
} from './useCategories';

// Menu Item hooks
export {
  useMenuItems,
  useMenuItemsByCategory,
  useMenuItem,
  useCreateMenuItem,
  useUpdateMenuItem,
  useToggleMenuItemAvailability,
  useDeleteMenuItem,
} from './useMenuItems';

// Order hooks
export {
  useMyOrders,
  useOrder,
  useTrackOrder,
  useCreateOrder,
  useCancelOrder,
  useAdminOrders,
  useUpdateOrderStatus,
  useMarkOrderPaid,
} from './useOrders';

// Re-export query hooks
export { useQuery, useMutation, useQueryClient, useInfiniteQuery, useQueries } from '@tanstack/react-query';

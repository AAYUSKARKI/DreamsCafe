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

// Auth hooks and utilities
// Auth hooks and utilities
export {
  useRegister,
  useLogin,
  useLogout,
  useForgotPassword,
  useResetPassword,
  useChangePassword,
  useCurrentUser,
  useIsAuthenticated,
  useUser,
  authStorage,
  type UserResponse,
  type LoginResponse,
  type AuthResponse,
  type RegisterResponse,
  type ApiMessageResponse,
  type ResetPasswordPayload,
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

//top items hooks
export {
  useTopItemIds
} from './useTopItems'

// Re-export query hooks
export { useQuery, useMutation, useQueryClient, useInfiniteQuery, useQueries } from '@tanstack/react-query';
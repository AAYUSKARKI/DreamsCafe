// Query client configuration
export { queryClient, queryKeys, createQueryClient } from './queryClient';

// Error handling utilities
export {
  ApiError,
  NetworkError,
  TimeoutError,
  isApiError,
  isNetworkError,
  isTimeoutError,
  getErrorMessage,
  HttpStatus,
  HttpStatusMessages,
  type ApiErrorResponse,
} from './errorHandler';

export { toNumber, formatPrice } from './price'
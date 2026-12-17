/**
 * API Error Types and Utilities
 * Provides type-safe error handling for API requests
 */

/**
 * Standard API error response structure
 */
export interface ApiErrorResponse {
  statusCode: number;
  message: string;
  error?: string;
  timestamp?: string;
  errors?: Record<string, string[]>;
}

type ErrorConstructorWithCapture = ErrorConstructor & {
  captureStackTrace?: (targetObject: object, constructorOpt?: NewableFunction) => void;
};

function captureStackTraceSafe(target: object, constructorOpt: NewableFunction): void {
  const errorConstructor = Error as ErrorConstructorWithCapture;
  if (typeof errorConstructor.captureStackTrace === 'function') {
    errorConstructor.captureStackTrace(target, constructorOpt);
  }
}

/**
 * Custom error class for API errors with additional context
 */
export class ApiError extends Error {
  public readonly statusCode: number;
  public readonly error: string | undefined;
  public readonly errors: Record<string, string[]> | undefined;
  public readonly timestamp: string;
  public readonly isApiError: boolean = true;

  constructor(
    message: string,
    statusCode: number = 500,
    error?: string,
    errors?: Record<string, string[]>
  ) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.error = error;
    this.errors = errors;
    this.timestamp = new Date().toISOString();

    Object.setPrototypeOf(this, new.target.prototype);
    captureStackTraceSafe(this, ApiError);
  }

  /**
   * Check if error is a client error (4xx)
   */
  get isClientError(): boolean {
    return this.statusCode >= 400 && this.statusCode < 500;
  }

  /**
   * Check if error is a server error (5xx)
   */
  get isServerError(): boolean {
    return this.statusCode >= 500 && this.statusCode < 600;
  }

  /**
   * Check if error is an authentication error (401)
   */
  get isAuthError(): boolean {
    return this.statusCode === 401;
  }

  /**
   * Check if error is a forbidden error (403)
   */
  get isForbiddenError(): boolean {
    return this.statusCode === 403;
  }

  /**
   * Check if error is a not found error (404)
   */
  get isNotFoundError(): boolean {
    return this.statusCode === 404;
  }

  /**
   * Check if error is a validation error (422)
   */
  get isValidationError(): boolean {
    return this.statusCode === 422;
  }

  /**
   * Convert to plain object for serialization
   */
  toJSON(): ApiErrorResponse {
    return {
      statusCode: this.statusCode,
      message: this.message,
      error: this.error,
      timestamp: this.timestamp,
      errors: this.errors,
    };
  }

  /**
   * Create ApiError from fetch response
   */
  static async fromResponse(response: Response): Promise<ApiError> {
    let message = 'An unexpected error occurred';
    let error: string | undefined;
    let errors: Record<string, string[]> | undefined;

    try {
      const data = await response.json();
      message = data.message || message;
      error = data.error;
      errors = data.errors;
    } catch {
      message = response.statusText || message;
    }

    return new ApiError(message, response.status, error, errors);
  }

  /**
   * Create ApiError from generic error
   */
  static fromError(error: unknown): ApiError {
    if (error instanceof ApiError) {
      return error;
    }

    if (error instanceof Error) {
      return new ApiError(error.message, 500, 'Internal Server Error');
    }

    return new ApiError('An unknown error occurred', 500, 'Unknown Error');
  }
}

/**
 * Network error class for when fetch fails completely
 */
export class NetworkError extends Error {
  public readonly isNetworkError: boolean = true;

  constructor(message: string = 'Network error. Please check your connection.') {
    super(message);
    this.name = 'NetworkError';

    Object.setPrototypeOf(this, new.target.prototype);
    captureStackTraceSafe(this, NetworkError);
  }
}

/**
 * Timeout error class
 */
export class TimeoutError extends Error {
  public readonly isTimeoutError: boolean = true;

  constructor(message: string = 'Request timed out. Please try again.') {
    super(message);
    this.name = 'TimeoutError';

    Object.setPrototypeOf(this, new.target.prototype);
    captureStackTraceSafe(this, TimeoutError);
  }
}

/**
 * Type guard to check if error is an ApiError
 */
export function isApiError(error: unknown): error is ApiError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'isApiError' in error &&
    (error as Record<string, unknown>).isApiError === true
  );
}

/**
 * Type guard to check if error is a NetworkError
 */
export function isNetworkError(error: unknown): error is NetworkError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'isNetworkError' in error &&
    (error as Record<string, unknown>).isNetworkError === true
  );
}

/**
 * Type guard to check if error is a TimeoutError
 */
export function isTimeoutError(error: unknown): error is TimeoutError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'isTimeoutError' in error &&
    (error as Record<string, unknown>).isTimeoutError === true
  );
}

/**
 * Get user-friendly error message
 */
export function getErrorMessage(error: unknown): string {
  if (isApiError(error)) {
    return error.message;
  }

  if (isNetworkError(error)) {
    return 'Unable to connect to server. Please check your internet connection.';
  }

  if (isTimeoutError(error)) {
    return 'The request took too long. Please try again.';
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'An unexpected error occurred. Please try again.';
}

/**
 * HTTP Status codes
 */
export const HttpStatus = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  UNPROCESSABLE_ENTITY: 422,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
} as const;

/**
 * HTTP Status message mapping
 */
export const HttpStatusMessages: Record<number, string> = {
  [HttpStatus.OK]: 'Success',
  [HttpStatus.CREATED]: 'Resource created successfully',
  [HttpStatus.NO_CONTENT]: 'No content',
  [HttpStatus.BAD_REQUEST]: 'Invalid request',
  [HttpStatus.UNAUTHORIZED]: 'Authentication required',
  [HttpStatus.FORBIDDEN]: 'Access denied',
  [HttpStatus.NOT_FOUND]: 'Resource not found',
  [HttpStatus.UNPROCESSABLE_ENTITY]: 'Validation failed',
  [HttpStatus.INTERNAL_SERVER_ERROR]: 'Server error',
  [HttpStatus.SERVICE_UNAVAILABLE]: 'Service unavailable',
};
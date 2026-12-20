import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseQueryOptions,
  type UseMutationOptions,
} from '@tanstack/react-query';
import { queryKeys } from '../lib/queryClient';
import { ApiError } from '../lib/errorHandler';
import type {
  ChangePasswordFormData,
  ForgotPasswordFormData,
  LoginFormData,
  RegisterFormData,
  ResetPasswordFormData,
} from '../types';

export interface UserResponse {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: UserResponse;
}

export interface AuthResponse {
  success: boolean;
  data: LoginResponse;
  message?: string;
}

export interface RegisterResponse {
  success: boolean;
  data: UserResponse;
  message?: string;
}

export interface RefreshTokenResponse {
  success?: boolean;
  data?: {
    accessToken?: string;
    refreshToken?: string;
  };
  accessToken?: string;
  refreshToken?: string;
}

export interface ApiMessageResponse {
  success?: boolean;
  message?: string;
}

export interface ResetPasswordPayload {
  token: string;
  data: ResetPasswordFormData;
}

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const ACCESS_TOKEN_KEY = 'accessToken';
const REFRESH_TOKEN_KEY = 'refreshToken';
const USER_KEY = 'user';

export const authStorage = {
  getAccessToken: (): string | null => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem(ACCESS_TOKEN_KEY);
    }
    return null;
  },

  setAccessToken: (token: string): void => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(ACCESS_TOKEN_KEY, token);
    }
  },

  getRefreshToken: (): string | null => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem(REFRESH_TOKEN_KEY);
    }
    return null;
  },

  setRefreshToken: (token: string): void => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(REFRESH_TOKEN_KEY, token);
    }
  },

  getUser: (): UserResponse | null => {
    if (typeof window !== 'undefined') {
      const userStr = localStorage.getItem(USER_KEY);
      if (userStr) {
        try {
          return JSON.parse(userStr) as UserResponse;
        } catch {
          return null;
        }
      }
    }
    return null;
  },

  setUser: (user: UserResponse): void => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    }
  },

  clearAuth: (): void => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(ACCESS_TOKEN_KEY);
      localStorage.removeItem(REFRESH_TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    }
  },

  isAuthenticated: (): boolean => {
    return Boolean(authStorage.getAccessToken());
  },
};

export async function refreshAccessToken(): Promise<boolean> {
  const refreshToken = authStorage.getRefreshToken();
  if (!refreshToken) {
    return false;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/users/refresh`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshToken }),
    });

    if (!response.ok) {
      return false;
    }

    const payload = (await response.json()) as RefreshTokenResponse;
    const nextAccessToken = payload.data?.accessToken ?? payload.accessToken;
    const nextRefreshToken = payload.data?.refreshToken ?? payload.refreshToken;

    if (!nextAccessToken) {
      return false;
    }

    authStorage.setAccessToken(nextAccessToken);
    if (nextRefreshToken) {
      authStorage.setRefreshToken(nextRefreshToken);
    }

    return true;
  } catch {
    return false;
  }
}

async function parseAuthJson<T>(response: Response): Promise<T> {
  let data: unknown = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message =
      (data as { message?: string } | null)?.message || 'Authentication request failed';
    throw new ApiError(message, response.status);
  }

  return data as T;
}

const registerUser = async (data: RegisterFormData): Promise<RegisterResponse> => {
  const response = await fetch(`${API_BASE_URL}/users/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return parseAuthJson<RegisterResponse>(response);
};

const loginUser = async (data: LoginFormData): Promise<AuthResponse> => {
  const response = await fetch(`${API_BASE_URL}/users/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return parseAuthJson<AuthResponse>(response);
};

const getCurrentUser = async (): Promise<AuthResponse> => {
  const token = authStorage.getAccessToken();
  const response = await fetch(`${API_BASE_URL}/users/me`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  return parseAuthJson<AuthResponse>(response);
};

const logoutUser = async (): Promise<void> => {
  const refreshToken = authStorage.getRefreshToken();
  const token = authStorage.getAccessToken();

  if (refreshToken && token) {
    try {
      await fetch(`${API_BASE_URL}/users/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ refreshToken }),
      });
    } catch (error) {
      console.error('Logout API error:', error);
    }
  }
  authStorage.clearAuth();
};

const forgotPasswordRequest = async (
  data: ForgotPasswordFormData
): Promise<ApiMessageResponse> => {
  const response = await fetch(`${API_BASE_URL}/users/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return parseAuthJson<ApiMessageResponse>(response);
};

const resetPasswordRequest = async ({
  token,
  data,
}: ResetPasswordPayload): Promise<ApiMessageResponse> => {
  const response = await fetch(
    `${API_BASE_URL}/users/reset-password/${encodeURIComponent(token)}`,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }
  );
  return parseAuthJson<ApiMessageResponse>(response);
};

const changePasswordRequest = async (
  data: ChangePasswordFormData
): Promise<ApiMessageResponse> => {
  const token = authStorage.getAccessToken();
  const response = await fetch(`${API_BASE_URL}/users/me/change-password`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(data),
  });
  return parseAuthJson<ApiMessageResponse>(response);
};

// ============================================
// Query Hooks
// ============================================

export const useCurrentUser = (options?: UseQueryOptions<AuthResponse, ApiError>) => {
  return useQuery<AuthResponse, ApiError>({
    queryKey: queryKeys.user.profile(),
    queryFn: () => getCurrentUser(),
    enabled: authStorage.isAuthenticated(),
    ...options,
  });
};

// ============================================
// Mutation Hooks
// ============================================

type RegisterMutationOptions = UseMutationOptions<RegisterResponse, ApiError, RegisterFormData>;
type LoginMutationOptions = UseMutationOptions<AuthResponse, ApiError, LoginFormData>;
type LogoutMutationOptions = UseMutationOptions<void, ApiError, void>;
type ForgotPasswordMutationOptions = UseMutationOptions<
  ApiMessageResponse,
  ApiError,
  ForgotPasswordFormData
>;
type ResetPasswordMutationOptions = UseMutationOptions<
  ApiMessageResponse,
  ApiError,
  ResetPasswordPayload
>;
type ChangePasswordMutationOptions = UseMutationOptions<
  ApiMessageResponse,
  ApiError,
  ChangePasswordFormData
>;

export const useRegister = (options?: RegisterMutationOptions) => {
  const { onSuccess, ...restOptions } = options ?? {};

  return useMutation<RegisterResponse, ApiError, RegisterFormData>({
    mutationFn: (data: RegisterFormData) => registerUser(data),
    ...restOptions,
    onSuccess: (...args) => {
      const [data] = args;
      if (data?.data) {
        authStorage.setUser(data.data as unknown as UserResponse);
      }
      (onSuccess as ((...a: typeof args) => unknown) | undefined)?.(...args);
    },
  });
};

export const useLogin = (options?: LoginMutationOptions) => {
  const queryClient = useQueryClient();
  const { onSuccess, ...restOptions } = options ?? {};

  return useMutation<AuthResponse, ApiError, LoginFormData>({
    mutationFn: (data: LoginFormData) => loginUser(data),
    ...restOptions,
    onSuccess: (...args) => {
      const [data] = args;
      if (data?.data) {
        authStorage.setAccessToken(data.data.accessToken);
        authStorage.setRefreshToken(data.data.refreshToken);
        authStorage.setUser(data.data.user);
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.user.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
      (onSuccess as ((...a: typeof args) => unknown) | undefined)?.(...args);
    },
  });
};

export const useLogout = (options?: LogoutMutationOptions) => {
  const queryClient = useQueryClient();
  const { onSuccess, ...restOptions } = options ?? {};

  return useMutation<void, ApiError, void>({
    mutationFn: () => logoutUser(),
    ...restOptions,
    onSuccess: (...args) => {
      authStorage.clearAuth();
      queryClient.removeQueries({ queryKey: queryKeys.user.all });
      queryClient.removeQueries({ queryKey: queryKeys.orders.all });
      (onSuccess as ((...a: typeof args) => unknown) | undefined)?.(...args);
    },
  });
};

export const useForgotPassword = (options?: ForgotPasswordMutationOptions) => {
  return useMutation<ApiMessageResponse, ApiError, ForgotPasswordFormData>({
    mutationFn: (data: ForgotPasswordFormData) => forgotPasswordRequest(data),
    ...options,
  });
};

export const useResetPassword = (options?: ResetPasswordMutationOptions) => {
  return useMutation<ApiMessageResponse, ApiError, ResetPasswordPayload>({
    mutationFn: (payload: ResetPasswordPayload) => resetPasswordRequest(payload),
    ...options,
  });
};

export const useChangePassword = (options?: ChangePasswordMutationOptions) => {
  const queryClient = useQueryClient();
  const { onSuccess, ...restOptions } = options ?? {};

  return useMutation<ApiMessageResponse, ApiError, ChangePasswordFormData>({
    mutationFn: (data: ChangePasswordFormData) => changePasswordRequest(data),
    ...restOptions,
    onSuccess: (...args) => {
      // Backend bumps authVersion and revokes refresh tokens on password change
      authStorage.clearAuth();
      queryClient.removeQueries({ queryKey: queryKeys.user.all });
      queryClient.removeQueries({ queryKey: queryKeys.orders.all });
      (onSuccess as ((...a: typeof args) => unknown) | undefined)?.(...args);
    },
  });
};

// ============================================
// Utility Hooks
// ============================================

export const useIsAuthenticated = (): boolean => {
  return authStorage.isAuthenticated();
};

export const useUser = (): UserResponse | null => {
  return authStorage.getUser();
};
import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseQueryOptions,
  type UseMutationOptions,
} from '@tanstack/react-query';
import { queryKeys } from '../lib/queryClient';
import { ApiError } from '../lib/errorHandler';
import type { LoginFormData, RegisterFormData } from '../types';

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
  const data = (await response.json()) as T;
  if (!response.ok) {
    throw new ApiError(
      (data as { message?: string })?.message || 'Authentication request failed',
      response.status
    );
  }
  return data;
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
    } catch {
      // Logout API call failed, clear local auth anyway
    }
  }
  authStorage.clearAuth();
};

const refreshAccessToken = async (): Promise<{ accessToken: string; refreshToken: string } | null> => {
  const refreshToken = authStorage.getRefreshToken();
  
  if (!refreshToken) {
    return null;
  }
  
  try {
    const response = await api.post<{ success: boolean; data: { accessToken: string; refreshToken: string } }>('/users/refresh', { refreshToken });
    
    if (response?.success && response.data?.accessToken && response.data?.refreshToken) {
      authStorage.setAccessToken(response.data.accessToken);
      authStorage.setRefreshToken(response.data.refreshToken);
      return { accessToken: response.data.accessToken, refreshToken: response.data.refreshToken };
    }
    return null;
  } catch {
    authStorage.clearAuth();
    return null;
  }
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

// ============================================
// Utility Hooks
// ============================================

export const useIsAuthenticated = (): boolean => {
  return authStorage.isAuthenticated();
};

export const useUser = (): UserResponse | null => {
  return authStorage.getUser();
};
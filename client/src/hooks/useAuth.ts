import { useMutation, useQuery, type UseQueryOptions, type UseMutationOptions } from '@tanstack/react-query';
import { api, queryKeys } from './useApi';
import type { LoginFormData, RegisterFormData } from '../types';
import { ApiError } from '../lib/errorHandler';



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
    localStorage.setItem(ACCESS_TOKEN_KEY, token);
  },

  getRefreshToken: (): string | null => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem(REFRESH_TOKEN_KEY);
    }
    return null;
  },

  setRefreshToken: (token: string): void => {
    localStorage.setItem(REFRESH_TOKEN_KEY, token);
  },

  getUser: (): UserResponse | null => {
    if (typeof window !== 'undefined') {
      const userStr = localStorage.getItem(USER_KEY);
      if (userStr) {
        try {
          return JSON.parse(userStr);
        } catch {
          return null;
        }
      }
    }
    return null;
  },

  setUser: (user: UserResponse | null): void => {
    if (user) {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(USER_KEY);
    }
  },

  clearAuth: (): void => {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },

  isAuthenticated: (): boolean => {
    return !!authStorage.getAccessToken();
  },
};



const registerUser = async (data: RegisterFormData): Promise<RegisterResponse> => {
  return api.post<RegisterResponse>('/users/register', data);
};

const loginUser = async (data: LoginFormData): Promise<AuthResponse> => {
  return api.post<AuthResponse>('/users/login', data);
};

const getCurrentUser = async (): Promise<AuthResponse> => {
  const token = authStorage.getAccessToken();
  return api.get<AuthResponse>('/users/me', {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
};

const logoutUser = async (): Promise<void> => {
  const refreshToken = authStorage.getRefreshToken();
  const token = authStorage.getAccessToken();
  
  if (refreshToken && token) {
    try {
      await api.post('/users/logout', { refreshToken }, {
        headers: { Authorization: `Bearer ${token}` },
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

/**
 * Hook to get the current authenticated user
 * Requires authentication
 */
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

/**
 * Hook to register a new user
 */
export const useRegister = (options?: UseMutationOptions<RegisterResponse, ApiError, RegisterFormData>) => {
  return useMutation<RegisterResponse, ApiError, RegisterFormData>({
    mutationFn: (data: RegisterFormData) => registerUser(data),
    onSuccess: (data) => {
      // Store user after successful registration
      if (data?.data) {
        authStorage.setUser(data.data);
      }
    },
    ...options,
  });
};

/**
 * Hook to login a user
 */
export const useLogin = (options?: UseMutationOptions<AuthResponse, ApiError, LoginFormData>) => {
  return useMutation<AuthResponse, ApiError, LoginFormData>({
    mutationFn: (data: LoginFormData) => loginUser(data),
    onSuccess: (data, variables, context, maybeExtra) => {
      if (data?.data?.accessToken && data?.data?.refreshToken && data?.data?.user) {
        authStorage.setAccessToken(data.data.accessToken);
        authStorage.setRefreshToken(data.data.refreshToken);
        authStorage.setUser(data.data.user);
      }
      if (options?.onSuccess) {
        options.onSuccess(data, variables, context, maybeExtra);
      }
    },
    onError: (error, variables, context, maybeExtra) => {
      if (options?.onError) {
        options.onError(error, variables, context, maybeExtra);
      }
    },
  });
};

/**
 * Hook to logout the current user
 */
export const useLogout = (options?: UseMutationOptions<void, ApiError, void>) => {
  return useMutation<void, ApiError, void>({
    mutationFn: () => logoutUser(),
    onSettled: () => {
      // Always clear auth storage after logout attempt (success or failure)
      authStorage.clearAuth();
    },
    ...options,
  });
};

// ============================================
// Utility Hooks
// ============================================

/**
 * Hook to check if user is authenticated
 */
export const useIsAuthenticated = (): boolean => {
  return authStorage.isAuthenticated();
};

/**
 * Hook to get cached user data
 */
export const useUser = (): UserResponse | null => {
  return authStorage.getUser();
};

// Export the refreshAccessToken function for use in API calls
export { refreshAccessToken };

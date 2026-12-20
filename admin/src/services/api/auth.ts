import apiClient from "./client";
import type {
  ApiResponse,
  ApiUser,
  AuthTokens,
  ForgotPasswordInput,
  RegisterInput,
  ResetPasswordInput,
  ChangePasswordInput,
} from "../../types/api";

type LoginResponse = {
  accessToken: string;
  refreshToken: string;
  user: ApiUser;
};

export const authApi = {
  login: async (email: string, password: string) => {
    const { data } = await apiClient.post<ApiResponse<LoginResponse>>(
      "/users/login",
      { email, password }
    );
    return {
      user: data.data.user,
      tokens: {
        accessToken: data.data.accessToken,
        refreshToken: data.data.refreshToken,
      } as AuthTokens,
    };
  },
  register: async (payload: RegisterInput) => {
    const { data } = await apiClient.post<ApiResponse<ApiUser>>(
      "/users/register",
      payload
    );
    return data.data;
  },
  refresh: async (refreshToken: string) => {
    const { data } = await apiClient.post<ApiResponse<AuthTokens>>(
      "/users/refresh",
      { refreshToken }
    );
    return data.data;
  },
  logout: async (refreshToken: string) => {
    const { data } = await apiClient.post<ApiResponse<string>>(
      "/users/logout",
      { refreshToken }
    );
    return data.data;
  },
  forgotPassword: async (payload: ForgotPasswordInput) => {
    const { data } = await apiClient.post<ApiResponse<string>>(
      "/users/forgot-password",
      payload
    );
    return data.data;
  },
  resetPassword: async (token: string, payload: ResetPasswordInput) => {
    const { data } = await apiClient.patch<ApiResponse<string>>(
      `/users/reset-password/${token}`,
      payload
    );
    return data.data;
  },
  changePassword: async (payload: ChangePasswordInput) => {
    const { data } = await apiClient.patch<ApiResponse<string>>(
      "/users/me/change-password",
      payload
    );
    return data.data;
  },
};

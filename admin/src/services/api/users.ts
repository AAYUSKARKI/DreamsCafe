import apiClient from "./client";
import type {
  ApiResponse,
  ApiUser,
  RegisterInput,
  UserCreateInput,
  UserUpdateInput,
} from "../../types/api";

export const usersApi = {
  list: async () => {
    const { data } = await apiClient.get<ApiResponse<ApiUser[]>>("/users");
    return data.data;
  },
  register: async (payload: RegisterInput) => {
    const { data } = await apiClient.post<ApiResponse<ApiUser>>(
      "/users/register",
      payload
    );
    return data.data;
  },
  getById: async (id: string) => {
    const { data } = await apiClient.get<ApiResponse<ApiUser>>(
      `/users/${id}`
    );
    return data.data;
  },
  me: async () => {
    const { data } = await apiClient.get<ApiResponse<ApiUser>>("/users/me");
    return data.data;
  },
  create: async (payload: UserCreateInput) => {
    const { data } = await apiClient.post<ApiResponse<ApiUser>>(
      "/users",
      payload
    );
    return data.data;
  },
  update: async (id: string, payload: UserUpdateInput) => {
    const { data } = await apiClient.put<ApiResponse<ApiUser>>(
      `/users/${id}`,
      payload
    );
    return data.data;
  },
  remove: async (id: string) => {
    const { data } = await apiClient.delete<ApiResponse<ApiUser>>(
      `/users/${id}`
    );
    return data.data;
  },
};

import apiClient from "./client";
import type { Category } from "../../types";
import type {
  ApiResponse,
  CategoryReorderInput,
  CategoryCreateInput,
  CategoryUpdateInput,
} from "../../types/api";

export const categoriesApi = {
  list: async () => {
    const { data } = await apiClient.get<ApiResponse<Category[]>>(
      "/categories"
    );
    return data.data;
  },
  listAll: async () => {
    const { data } = await apiClient.get<ApiResponse<Category[]>>(
      "/categories/all"
    );
    return data.data;
  },
  getById: async (id: string) => {
    const { data } = await apiClient.get<ApiResponse<Category>>(
      `/categories/${id}`
    );
    return data.data;
  },
  create: async (payload: CategoryCreateInput) => {
    const { data } = await apiClient.post<ApiResponse<Category>>(
      "/categories",
      payload
    );
    return data.data;
  },
  update: async (id: string, payload: CategoryUpdateInput) => {
    const { data } = await apiClient.patch<ApiResponse<Category>>(
      `/categories/${id}`,
      payload
    );
    return data.data;
  },
  toggleStatus: async (id: string, isActive: boolean) => {
    const { data } = await apiClient.patch<ApiResponse<Category>>(
      `/categories/${id}/status`,
      { isActive }
    );
    return data.data;
  },
  reorder: async (payload: CategoryReorderInput[]) => {
    const { data } = await apiClient.patch<ApiResponse<Category[]>>(
      "/categories/reorder",
      payload
    );
    return data.data;
  },
  remove: async (id: string) => {
    const { data } = await apiClient.delete<ApiResponse<Category>>(
      `/categories/${id}`
    );
    return data.data;
  },
};

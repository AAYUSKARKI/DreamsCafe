import apiClient from "./client";
import type { MenuItem } from "../../types";
import type {
  ApiResponse,
  MenuItemFilters,
  MenuItemCreatePayload,
  MenuItemUpdatePayload,
} from "../../types/api";

export const menuItemsApi = {
  list: async (filters?: MenuItemFilters) => {
    const { data } = await apiClient.get<ApiResponse<MenuItem[]>>(
      "/menu-items",
      { params: filters }
    );
    return data.data;
  },
  listByCategory: async (categoryId: string) => {
    const { data } = await apiClient.get<ApiResponse<MenuItem[]>>(
      `/menu-items/category/${categoryId}`
    );
    return data.data;
  },
  getById: async (id: string) => {
    const { data } = await apiClient.get<ApiResponse<MenuItem>>(
      `/menu-items/${id}`
    );
    return data.data;
  },
  create: async (payload: MenuItemCreatePayload) => {
    const { data } = await apiClient.post<ApiResponse<MenuItem>>(
      "/menu-items",
      payload
    );
    return data.data;
  },
  update: async (id: string, payload: MenuItemUpdatePayload) => {
    const { data } = await apiClient.patch<ApiResponse<MenuItem>>(
      `/menu-items/${id}`,
      payload
    );
    return data.data;
  },
  remove: async (id: string) => {
    const { data } = await apiClient.delete<ApiResponse<MenuItem | null>>(
      `/menu-items/${id}`
    );
    return data.data;
  },
  toggleAvailability: async (id: string, isAvailable: boolean) => {
    const { data } = await apiClient.patch<ApiResponse<MenuItem>>(
      `/menu-items/${id}/availability`,
      { isAvailable }
    );
    return data.data;
  },
};

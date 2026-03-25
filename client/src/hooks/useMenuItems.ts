import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from './useApi';
import { queryKeys } from '../lib/queryClient';
import type { MenuItem, MenuItemFilters, ApiResponse } from '../types';

// API base URL
const API_BASE = '/menu-items';

// Build query string from filters
function buildQueryString(filters?: MenuItemFilters): string {
  if (!filters) return '';
  
  const params = new URLSearchParams();
  
  if (filters.categoryId) params.append('categoryId', filters.categoryId);
  if (filters.isVeg !== undefined) params.append('isVeg', String(filters.isVeg));
  if (filters.isAvailable !== undefined) params.append('isAvailable', String(filters.isAvailable));
  if (filters.search) params.append('search', filters.search);
  if (filters.sortBy) params.append('sortBy', filters.sortBy);
  if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);
  
  return params.toString() ? `?${params.toString()}` : '';
}

// Fetch all menu items with optional filters
export function useMenuItems(filters?: MenuItemFilters) {
  const queryString = buildQueryString(filters);
  
  return useQuery({
    queryKey: queryKeys.menuItems.list(queryString),
    queryFn: async () => {
      const response = await api.get<ApiResponse<MenuItem[]>>(`${API_BASE}${queryString}`);
      return response.data;
    },
  });
}

// Fetch menu items by category
export function useMenuItemsByCategory(categoryId: string) {
  return useQuery({
    queryKey: queryKeys.menuItems.byCategory(categoryId),
    queryFn: async () => {
      const response = await api.get<ApiResponse<MenuItem[]>>(`${API_BASE}/category/${categoryId}`);
      return response.data;
    },
    enabled: !!categoryId,
  });
}

// Fetch single menu item by ID
export function useMenuItem(id: string) {
  return useQuery({
    queryKey: queryKeys.menuItems.detail(id),
    queryFn: async () => {
      const response = await api.get<ApiResponse<MenuItem>>(`${API_BASE}/${id}`);
      return response.data;
    },
    enabled: !!id,
  });
}

// Create menu item mutation (Admin)
export function useCreateMenuItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await api.post<ApiResponse<MenuItem>>(`${API_BASE}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.menuItems.all });
    },
  });
}

// Update menu item mutation (Admin)
export function useUpdateMenuItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: FormData }) => {
      const response = await api.patch<ApiResponse<MenuItem>>(`${API_BASE}/${id}`, data, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.menuItems.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.menuItems.detail(variables.id) });
    },
  });
}

// Toggle menu item availability (Admin)
export function useToggleMenuItemAvailability() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, isAvailable }: { id: string; isAvailable: boolean }) => {
      const response = await api.patch<ApiResponse<MenuItem>>(`${API_BASE}/${id}/availability`, { isAvailable });
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.menuItems.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.menuItems.detail(variables.id) });
    },
  });
}

// Delete menu item mutation (Admin)
export function useDeleteMenuItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await api.delete<ApiResponse<MenuItem>>(`${API_BASE}/${id}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.menuItems.all });
    },
  });
}

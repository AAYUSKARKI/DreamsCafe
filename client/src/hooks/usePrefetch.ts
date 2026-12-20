import { useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../lib/queryClient';
import { api } from './useApi';
import type { MenuItem, ApiResponse, MenuItemFilters } from '../types';

/**
 * Prefetch hook for menu items
 * Enables preloading data before user navigates to improve UX
 * 
 * @example
 * const { prefetchMenuItems, prefetchMenuItem } = usePrefetchMenuItems();
 * 
 * // Prefetch all menu items when hovering over menu link
 * const handlers = usePrefetchOnHover(() => prefetchMenuItems());
 * 
 * // Prefetch specific item when hovering over product card
 * <ProductCard onMouseEnter={() => prefetchMenuItem(id)} />
 */
export function usePrefetchMenuItems() {
  const queryClient = useQueryClient();

  /**
   * Prefetch all menu items with optional filters
   * Useful when navigating to menu page
   */
  const prefetchMenuItems = async (filters?: MenuItemFilters) => {
    const queryString = buildFilterString(filters);
    const queryKey = queryKeys.menuItems.list(queryString);

    // Only prefetch if not already cached
    if (!queryClient.getQueryData(queryKey)) {
      await queryClient.prefetchQuery({
        queryKey,
        queryFn: async () => {
          const response = await api.get<ApiResponse<MenuItem[]>>(`/menu-items${queryString}`);
          return response.data;
        },
        staleTime: 5 * 60 * 1000, // 5 minutes
      });
    }
  };

  /**
   * Prefetch single menu item by ID
   * Useful when hovering over a product card
   */
  const prefetchMenuItem = async (id: string) => {
    const queryKey = queryKeys.menuItems.detail(id);

    // Only prefetch if not already cached
    if (!queryClient.getQueryData(queryKey)) {
      await queryClient.prefetchQuery({
        queryKey,
        queryFn: async () => {
          const response = await api.get<ApiResponse<MenuItem>>(`/menu-items/${id}`);
          return response.data;
        },
        staleTime: 5 * 60 * 1000,
      });
    }
  };

  /**
   * Prefetch menu items by category
   */
  const prefetchMenuItemsByCategory = async (categoryId: string) => {
    const queryKey = queryKeys.menuItems.byCategory(categoryId);

    if (!queryClient.getQueryData(queryKey)) {
      await queryClient.prefetchQuery({
        queryKey,
        queryFn: async () => {
          const response = await api.get<ApiResponse<MenuItem[]>>(`/menu-items/category/${categoryId}`);
          return response.data;
        },
        staleTime: 5 * 60 * 1000,
      });
    }
  };

  /**
   * Warm up the cache with common queries
   * Call this on app initialization or when user is idle
   */
  const warmUpCache = async () => {
    // Prefetch categories (usually needed on menu page)
    const categoriesKey = queryKeys.categories.list();
    if (!queryClient.getQueryData(categoriesKey)) {
      await queryClient.prefetchQuery({
        queryKey: categoriesKey,
        queryFn: async () => {
          const response = await api.get<ApiResponse<unknown[]>>('/categories');
          return response.data;
        },
        staleTime: 10 * 60 * 1000, // 10 minutes for static data
      });
    }

    // Prefetch featured/available items for home page
    const featuredKey = queryKeys.menuItems.list('?isAvailable=true');
    if (!queryClient.getQueryData(featuredKey)) {
      await queryClient.prefetchQuery({
        queryKey: featuredKey,
        queryFn: async () => {
          const response = await api.get<ApiResponse<MenuItem[]>>('/menu-items?isAvailable=true');
          return response.data;
        },
        staleTime: 5 * 60 * 1000,
      });
    }
  };

  return {
    prefetchMenuItems,
    prefetchMenuItem,
    prefetchMenuItemsByCategory,
    warmUpCache,
  };
}

/**
 * Build query string from filters
 */
function buildFilterString(filters?: MenuItemFilters): string {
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

export default usePrefetchMenuItems;

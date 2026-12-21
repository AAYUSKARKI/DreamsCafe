import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from './useApi';
import { queryKeys } from '../lib/queryClient';
import { authStorage } from './useAuth';
import type { Order, OrderFilters, CreateOrderInput, ApiResponse } from '../types';

// API base URL
const API_BASE = '/orders';

// Build query string from filters
function buildQueryString(filters?: OrderFilters): string {
  if (!filters) return '';

  const params = new URLSearchParams();

  if (filters.page) params.append('page', String(filters.page));
  if (filters.limit) params.append('limit', String(filters.limit));
  if (filters.status) params.append('status', filters.status);
  if (filters.paymentStatus) params.append('paymentStatus', filters.paymentStatus);
  if (filters.paymentMethod) params.append('paymentMethod', filters.paymentMethod);

  return params.toString() ? `?${params.toString()}` : '';
}

function hasToken(): boolean {
  return Boolean(authStorage.getAccessToken());
}

// Fetch current user's orders (history)
export function useMyOrders(options?: { enabled?: boolean }) {
  const isAuthenticated = hasToken();

  return useQuery({
    queryKey: queryKeys.orders.myOrders(),
    queryFn: async () => {
      const response = await api.get<ApiResponse<Order[]>>(`${API_BASE}/my-orders`);
      return response.data;
    },
    enabled: isAuthenticated && (options?.enabled ?? true),
  });
}

// Fetch single order by ID
export function useOrder(id: string) {
  return useQuery({
    queryKey: queryKeys.orders.detail(id),
    queryFn: async () => {
      const response = await api.get<ApiResponse<Order>>(`${API_BASE}/${id}`);
      return response.data;
    },
    enabled: Boolean(id) && hasToken(),
  });
}

// Track order by ID (shortId or UUID)
export function useTrackOrder(id: string) {
  return useQuery({
    queryKey: queryKeys.orders.track(id),
    queryFn: async () => {
      const response = await api.get<ApiResponse<Order>>(`${API_BASE}/${id}`);
      return response.data;
    },
    enabled: Boolean(id),
  });
}

// Create new order - uses /orders/delivery for customer delivery orders
export function useCreateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateOrderInput) => {
      const response = await api.post<ApiResponse<Order>>(`${API_BASE}/delivery`, data);
      return response.data;
    },
    onSuccess: () => {
      localStorage.removeItem('dreams_cafe_cart');
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.myOrders() });
    },
  });
}

// Cancel order
export function useCancelOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, reason }: { id: string; reason: string }) => {
      const response = await api.patch<ApiResponse<Order>>(`${API_BASE}/${id}/cancel`, { reason });
      return response.data;
    },
    onSuccess: (data, variables) => {
      if (data) {
        queryClient.setQueryData(queryKeys.orders.detail(variables.id), data);
        queryClient.setQueryData(queryKeys.orders.track(variables.id), data);
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.myOrders() });
    },
  });
}

// Admin: Fetch all orders with filters
export function useAdminOrders(filters?: OrderFilters, options?: { enabled?: boolean }) {
  const queryString = buildQueryString(filters);
  const isAuthenticated = hasToken();

  return useQuery({
    queryKey: queryKeys.orders.list(queryString),
    queryFn: async () => {
      const response = await api.get<
        ApiResponse<{
          data: Order[];
          meta: { total: number; page: number; limit: number; totalPages: number };
        }>
      >(`${API_BASE}${queryString}`);
      return response.data;
    },
    enabled: isAuthenticated && (options?.enabled ?? true),
  });
}

// Admin: Update order status
export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const response = await api.patch<ApiResponse<Order>>(`${API_BASE}/${id}/status`, { status });
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.detail(variables.id) });
    },
  });
}

// Admin: Mark order as paid
export function useMarkOrderPaid() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await api.patch<ApiResponse<Order>>(`${API_BASE}/${id}/pay`, {});
      return response.data;
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.detail(id) });
    },
  });
}
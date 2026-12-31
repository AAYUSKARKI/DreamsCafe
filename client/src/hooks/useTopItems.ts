import { useQuery } from '@tanstack/react-query';
import { api } from './useApi';
import type { ApiResponse } from '../types';

export function useTopItemIds() {
  return useQuery({
    queryKey: ['top-items'],
    queryFn: async () => {
      const response = await api.get<ApiResponse<string[]>>('/orders/top-items');
      return response.data;
    },
    staleTime: 10 * 60 * 1000,
  });
}
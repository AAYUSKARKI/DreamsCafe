import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { api } from "../services/api";
import { queryKeys } from "../lib/queryClient";
import type {
  Order,
  OrderStatus,
  Paginated,
  PaymentStatus,
} from "../types/api";
import { getErrorMessage } from "../utils/errorHandler";
import { createLogger } from "../utils/logger";

const logger = createLogger("orders");

interface UsePaginatedOrdersOptions {
  status?: OrderStatus;
  source?: "POS" | "DELIVERY";
  paymentStatus?: PaymentStatus;
  search?: string;
  from?: string;
  to?: string;
  page: number;
  limit: number;
  enabled?: boolean;
  refreshToken?: number;
  transform?: (response: Paginated<Order>) => Paginated<Order>;
}

const emptyOrders: Paginated<Order> = {
  data: [],
  meta: {
    total: 0,
    page: 1,
    limit: 1,
    totalPages: 1,
  },
};

export function usePaginatedOrders({
  status,
  source,
  paymentStatus,
  search,
  from,
  to,
  page,
  limit,
  enabled = true,
  refreshToken = 0,
  transform,
}: UsePaginatedOrdersOptions) {
  const requestParams = useMemo(
    () => ({
      status,
      source,
      paymentStatus,
      search,
      from,
      to,
      sortBy: "createdAt" as const,
      sortOrder: "desc" as const,
      page,
      limit,
    }),
    [from, limit, page, paymentStatus, search, source, status, to]
  );

  const query = useQuery({
    queryKey: [...queryKeys.orders.list(requestParams), refreshToken] as const,
    queryFn: async () => {
      const response = await api.orders.list(requestParams);
      return transform ? transform(response) : response;
    },
    enabled,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });

  if (query.error) {
    logger.error("Failed to load orders", {
      requestParams,
      err: query.error,
    });
  }

  return {
    orders: query.data ?? emptyOrders,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isRefreshing: query.isFetching && !query.isLoading,
    isPlaceholderData: query.isPlaceholderData,
    error: query.error ? getErrorMessage(query.error) : null,
    refetch: query.refetch,
  };
}

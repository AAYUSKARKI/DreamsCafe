import { useEffect, useMemo, useState } from "react";
import { api } from "../services/api";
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
  const [orders, setOrders] = useState<Paginated<Order>>(emptyOrders);
  const [isLoading, setIsLoading] = useState(enabled);
  const [error, setError] = useState<string | null>(null);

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

  useEffect(() => {
    if (!enabled) return;

    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      setIsLoading(true);
      setError(null);
    });

    api.orders
      .list(requestParams)
      .then((response) => {
        if (!active) return;
        const nextResponse = transform ? transform(response) : response;
        setOrders(nextResponse);
      })
      .catch((err) => {
        if (!active) return;
        logger.error("Failed to load orders", { requestParams, err });
        setError(getErrorMessage(err));
        setOrders(emptyOrders);
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [enabled, refreshToken, requestParams, transform]);

  return {
    orders,
    isLoading,
    error,
  };
}

import { useQuery } from "@tanstack/react-query";
import type { MenuItem } from "../types";
import { api } from "../services/api";
import { queryKeys } from "../lib/queryClient";

export type ErrorType = "offline" | "timeout" | "network" | "server" | "unknown";

const getErrorType = (err: unknown): ErrorType => {
  if (!navigator.onLine) return "offline";

  if (err && typeof err === "object") {
    const error = err as {
      code?: string;
      message?: string;
      response?: { status?: number };
    };

    if (error.code === "ECONNABORTED" || error.message?.includes("timeout")) {
      return "timeout";
    }
    if (!error.response && error.code && error.code !== "ERR_CANCELED") {
      return "network";
    }
    if ((error.response?.status ?? 0) >= 500) return "server";
  }

  return "unknown";
};

const getErrorMessage = (errorType: ErrorType): string => {
  switch (errorType) {
    case "offline":
      return "You're offline. Please reconnect to load menu items.";
    case "timeout":
      return "Menu loading took too long. Please try again.";
    case "network":
      return "Network error. Please check your connection.";
    case "server":
      return "Server error. Please try again later.";
    default:
      return "Unable to load menu items. Please try again.";
  }
};

export function useCategoryMenuItems(categoryId: string) {
  const query = useQuery({
    queryKey: queryKeys.menuItems.list({
      categoryId,
      isAvailable: true,
    }),
    queryFn: async () => {
      const data = await api.menuItems.list({
        categoryId,
        isAvailable: true,
      });

      return data.map((item) => ({
        ...item,
        price: Number(item.price),
      })) as MenuItem[];
    },
    enabled: Boolean(categoryId),
    staleTime: 30_000,
  });

  const errorType = query.error ? getErrorType(query.error) : null;

  return {
    items: query.data ?? [],
    isLoading: query.isLoading,
    error: errorType ? getErrorMessage(errorType) : null,
    errorType,
    isCached: query.isStale && Boolean(query.data),
    isRefreshing: query.isRefetching,
    refresh: () => query.refetch(),
  };
}

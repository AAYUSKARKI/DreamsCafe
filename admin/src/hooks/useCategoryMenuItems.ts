import { useQuery } from "@tanstack/react-query";
import { api } from "../services/api";
import { queryKeys } from "../lib/queryClient";
import type { MenuItem } from "../types";

export type ErrorType = "offline" | "timeout" | "network" | "server" | "unknown";

export const ALL_CATEGORIES_ID = "all";
const PAGE_LIMIT = 100;
const MAX_PAGES = 20; // safety guard: up to 2,000 items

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

async function fetchAllAvailableMenuItems(): Promise<MenuItem[]> {
  const byId = new Map<string, MenuItem>();

  for (let page = 1; page <= MAX_PAGES; page++) {
    const batch = await api.menuItems.list({
      isAvailable: true,
      limit: PAGE_LIMIT,
      page,
    });

    if (!batch.length) break;

    for (const item of batch) {
      byId.set(item.id, item);
    }

    if (batch.length < PAGE_LIMIT) break;
  }

  return Array.from(byId.values());
}

export function useCategoryMenuItems(categoryId: string, enabled = true) {
  const isAll = categoryId === ALL_CATEGORIES_ID;

  const query = useQuery({
    queryKey: isAll
      ? ([...queryKeys.menuItems.all, "all", { isAvailable: true }] as const)
      : queryKeys.menuItems.list({ categoryId, isAvailable: true }),
    queryFn: () =>
      isAll
        ? fetchAllAvailableMenuItems()
        : api.menuItems.list({
            categoryId,
            isAvailable: true,
            limit: PAGE_LIMIT,
          }),
    enabled: enabled && Boolean(categoryId),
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
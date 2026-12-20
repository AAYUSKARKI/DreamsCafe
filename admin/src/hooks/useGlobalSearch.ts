import { useQuery } from "@tanstack/react-query";
import type { MenuItem } from "../types";
import { api } from "../services/api";
import { queryKeys } from "../lib/queryClient";
import useDebouncedValue from "./useDebouncedValue";

export type SearchErrorType = "offline" | "timeout" | "network" | "server" | "unknown";

const getErrorType = (err: unknown): SearchErrorType => {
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

const getErrorMessage = (errorType: SearchErrorType): string => {
  switch (errorType) {
    case "offline":
      return "You're offline. Cannot perform search.";
    case "timeout":
      return "Search took too long. Please try again.";
    case "network":
      return "Network error. Please check your connection.";
    case "server":
      return "Server error. Please try again later.";
    default:
      return "Search failed. Please try again.";
  }
};

export function useGlobalSearch(searchQuery: string, enabled: boolean = true) {
  const debouncedQuery = useDebouncedValue(searchQuery.trim(), 300);
  const isEnabled = enabled && debouncedQuery.length > 0;

  const query = useQuery({
    queryKey: queryKeys.menuItems.search(debouncedQuery),
    queryFn: async () => {
      const data = await api.menuItems.list({
        search: debouncedQuery,
        isAvailable: true,
      });

      return data.map((item) => ({
        ...item,
        price: Number(item.price),
      })) as MenuItem[];
    },
    enabled: isEnabled,
    staleTime: 30_000,
  });

  const errorType = query.error ? getErrorType(query.error) : null;

  return {
    items: query.data ?? [],
    isLoading: query.isLoading,
    error: errorType ? getErrorMessage(errorType) : null,
    errorType,
    isCached: query.isStale && Boolean(query.data),
  };
}

import { QueryClient } from "@tanstack/react-query";
import type {
  MenuItemFilters,
  OrderStats,
  OrderStatus,
  OrderSource,
  Paginated,
  PaymentMethod,
  PaymentStatus,
} from "../types/api";

type OrderListParams = {
  page?: number;
  limit?: number;
  status?: OrderStatus;
  source?: OrderSource;
  paymentStatus?: PaymentStatus;
  paymentMethod?: PaymentMethod;
  userId?: string;
  search?: string;
  from?: string;
  to?: string;
  sortBy?: "createdAt" | "grandTotal" | "status" | "paymentStatus";
  sortOrder?: "asc" | "desc";
};

export type MenuCatalogData = {
  categories: import("../types").Category[];
  menuItems: import("../types").MenuItem[];
};

export const queryKeys = {
  categories: {
    all: ["categories"] as const,
    active: () => ["categories", "active"] as const,
    admin: () => ["categories", "admin"] as const,
  },
  users: {
    all: ["users"] as const,
    list: () => ["users", "list"] as const,
  },
  menuCatalog: {
    all: ["menuCatalog"] as const,
    detail: () => ["menuCatalog", "detail"] as const,
  },
  menuItems: {
    all: ["menuItems"] as const,
    list: (filters?: MenuItemFilters) => ["menuItems", "list", filters ?? {}] as const,
    search: (query: string) => ["menuItems", "search", query] as const,
  },
  orders: {
    all: ["orders"] as const,
    list: (params: OrderListParams) => ["orders", "list", params] as const,
    myOrders: () => ["orders", "myOrders"] as const,
    cashierHistory: (role: string | undefined) =>
      ["orders", "cashierHistory", role ?? "guest"] as const,
  },
  orderStats: {
    all: ["orderStats"] as const,
    detail: (days: number) => ["orderStats", days] as const,
  },
  reports: {
    all: ["reports"] as const,
    sourceSummary: (days: number) => ["reports", "sourceSummary", days] as const,
  },
  health: {
    all: ["health"] as const,
    system: () => ["health", "system"] as const,
  },
};

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      gcTime: 10 * 60 * 1000,
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
      retry: 1,
    },
    mutations: {
      retry: 0,
    },
  },
});

export const updateMenuCatalogCache = (
  updater: (current: MenuCatalogData | undefined) => MenuCatalogData | undefined
) => {
  queryClient.setQueryData<MenuCatalogData>(
    queryKeys.menuCatalog.detail(),
    updater
  );
};

export const updateUsersCache = (
  updater: (
    current: import("../types/api").ApiUser[] | undefined
  ) => import("../types/api").ApiUser[] | undefined
) => {
  queryClient.setQueryData(queryKeys.users.list(), updater);
};

export type OrderListQueryData = Paginated<import("../types/api").Order>;
export type OrderStatsQueryData = OrderStats;

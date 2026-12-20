import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { DateFilter, Order } from "../../../types/order";
import { api } from "../../../services/api";
import { queryKeys } from "../../../lib/queryClient";
import { isSameDay } from "../../../utils";
import type { Order as ApiOrder } from "../../../types/api";
import { useAuth } from "../../../contexts/AuthContext";
import { getErrorMessage } from "../../../utils/errorHandler";
import OrderFilters from "./OrderFilters";
import OrderTable from "./OrderTable";
import Pagination from "./Pagination";

const ITEMS_PER_PAGE = 6;

export default function OrderHistory() {
  const [filter, setFilter] = useState<DateFilter>("Today");
  const [page, setPage] = useState(1);
  const { user } = useAuth();

  const menuItemsQuery = useQuery({
    queryKey: queryKeys.menuItems.list(),
    queryFn: () => api.menuItems.list(),
    staleTime: 5 * 60 * 1000,
  });

  const ordersQuery = useQuery<ApiOrder[]>({
    queryKey:
      user?.role === "cashier"
        ? queryKeys.orders.cashierHistory(user.role)
        : queryKeys.orders.myOrders(),
    queryFn: async () => {
      if (user?.role === "cashier") {
        const response = await api.orders.list({ limit: 20, page: 1 });
        return response.data;
      }

      return api.orders.getMyOrders();
    },
    enabled: Boolean(user),
    staleTime: 30_000,
  });

  const orders = useMemo<Order[]>(() => {
    const menuLookup = new Map(
      (menuItemsQuery.data ?? []).map((item) => [item.id, item.name])
    );

    return (ordersQuery.data ?? []).map((order) => ({
      id: order.id,
      shortId: order.shortId,
      status: order.status,
      createdAt: order.createdAt,
      total: Number(order.grandTotal),
      source: order.source,
      items: order.items.map((item) => ({
        name:
          item.name ??
          item.menuItem?.name ??
          menuLookup.get(item.menuItemId) ??
          "Menu Item",
        qty: item.quantity,
      })),
    }));
  }, [menuItemsQuery.data, ordersQuery.data]);

  const isLoading = menuItemsQuery.isLoading || ordersQuery.isLoading;
  const error = ordersQuery.error
    ? getErrorMessage(ordersQuery.error)
    : menuItemsQuery.error
      ? getErrorMessage(menuItemsQuery.error)
      : null;

  const filteredOrders = useMemo(() => {
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);
    const weekAgo = new Date();
    weekAgo.setDate(today.getDate() - 6);

    return orders.filter((order) => {
      const orderDate = new Date(order.createdAt);
      if (filter === "Today") return isSameDay(orderDate, today);
      if (filter === "Yesterday") return isSameDay(orderDate, yesterday);
      return orderDate >= weekAgo;
    });
  }, [orders, filter]);

  const totalPages = Math.ceil(filteredOrders.length / ITEMS_PER_PAGE);
  const start = (page - 1) * ITEMS_PER_PAGE;
  const paginatedOrders = filteredOrders.slice(start, start + ITEMS_PER_PAGE);

  return (
    <div className="p-2">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Order History</h1>
          <p className="text-xs text-slate-500">
            Recent orders prepared at the counter.
          </p>
        </div>
      </div>

      <OrderFilters
        filter={filter}
        setFilter={(next) => {
          setFilter(next);
          setPage(1);
        }}
      />

      {isLoading ? (
        <div className="text-center py-10 text-sm text-slate-500">
          Loading orders...
        </div>
      ) : error ? (
        <div className="text-center py-10 text-sm text-rose-500">{error}</div>
      ) : (
        <OrderTable orders={paginatedOrders} />
      )}

      {totalPages > 1 && (
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}

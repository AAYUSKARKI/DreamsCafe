import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { toDashboardOrder, type DateFilter } from "../../../types/order";
import { api } from "../../../services/api";
import { queryKeys } from "../../../lib/queryClient";
import { useAuth } from "../../../contexts/AuthContext";
import { getErrorMessage } from "../../../utils/errorHandler";
import OrderFilters from "./OrderFilters";
import OrderTable from "./OrderTable";
import Pagination from "./Pagination";

const ITEMS_PER_PAGE = 6;

/** Start and end of the chosen period, in the browser's local time */
function getRange(filter: DateFilter) {
  const from = new Date();
  from.setHours(0, 0, 0, 0);
  const to = new Date();
  to.setHours(23, 59, 59, 999);

  if (filter === "Yesterday") {
    from.setDate(from.getDate() - 1);
    to.setDate(to.getDate() - 1);
  } else if (filter === "Last 7 Days") {
    from.setDate(from.getDate() - 6);
  }

  return { from: from.toISOString(), to: to.toISOString() };
}

export default function OrderHistory() {
  const [filter, setFilter] = useState<DateFilter>("Today");
  const [page, setPage] = useState(1);
  const { user } = useAuth();
  const isStaff = user?.role === "cashier" || user?.role === "admin";
  const { from, to } = getRange(filter);

  const ordersQuery = useQuery({
    queryKey: [...queryKeys.orders.all, "history", user?.role, from, to, page],
    queryFn: async () => {
      if (isStaff) {
        const res = await api.orders.list({ from, to, page, limit: ITEMS_PER_PAGE });
        return { orders: res.data, totalPages: res.meta.totalPages };
      }

      // /my-orders has no filters, so filter and paginate here
      const mine = (await api.orders.getMyOrders()).filter((o) => {
        const time = new Date(o.createdAt).getTime();
        return time >= Date.parse(from) && time <= Date.parse(to);
      });
      const start = (page - 1) * ITEMS_PER_PAGE;
      return {
        orders: mine.slice(start, start + ITEMS_PER_PAGE),
        totalPages: Math.ceil(mine.length / ITEMS_PER_PAGE),
      };
    },
    enabled: Boolean(user),
    staleTime: 30_000,
    placeholderData: keepPreviousData,
  });

  const orders = (ordersQuery.data?.orders ?? []).map(toDashboardOrder);
  const totalPages = ordersQuery.data?.totalPages ?? 0;

  return (
    <div className="p-2">
      <div className="mb-4">
        <h1 className="text-xl font-semibold text-slate-900">Order History</h1>
        <p className="text-xs text-slate-500">Recent orders.</p>
      </div>

      <OrderFilters
        filter={filter}
        setFilter={(next) => {
          setFilter(next);
          setPage(1);
        }}
      />

      {ordersQuery.isLoading ? (
        <div className="text-center py-10 text-sm text-slate-500">Loading orders...</div>
      ) : ordersQuery.error ? (
        <div className="text-center py-10 text-sm text-rose-500">
          {getErrorMessage(ordersQuery.error)}
        </div>
      ) : (
        <OrderTable orders={orders} />
      )}

      {totalPages > 1 && (
        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      )}
    </div>
  );
}
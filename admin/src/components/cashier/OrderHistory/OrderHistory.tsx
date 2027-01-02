import { useMemo, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { toDashboardOrder, type DateFilter } from "../../../types/order";
import { api } from "../../../services/api";
import { queryKeys } from "../../../lib/queryClient";
import { useAuth } from "../../../contexts/AuthContext";
import { getErrorMessage } from "../../../utils/errorHandler";
import OrderFilters, { type StatusFilter } from "./OrderFilters";
import OrderTable from "./OrderTable";
import Pagination from "./Pagination";

const ITEMS_PER_PAGE = 6;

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
  const [status, setStatus] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");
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

  const rawOrders = (ordersQuery.data?.orders ?? []).map(toDashboardOrder);
  const totalPages = ordersQuery.data?.totalPages ?? 0;

  const orders = useMemo(() => {
    const q = search.trim().toLowerCase().replace(/^#/, "");
    return rawOrders.filter((order) => {
      const orderStatus = order.status.toLowerCase();
      if (status !== "all" && orderStatus !== status) return false;
      if (!q) return true;
      const inId = String(order.shortId).toLowerCase().includes(q);
      const inItems = order.items.some((i) => i.name.toLowerCase().includes(q));
      return inId || inItems;
    });
  }, [rawOrders, status, search]);

  return (
    <div className="p-2">
      <div className="mb-3">
        <h1 className="font-serif text-xl font-bold">Order history</h1>
      </div>

      <OrderFilters
        filter={filter}
        setFilter={(next) => {
          setFilter(next);
          setPage(1);
        }}
        status={status}
        setStatus={(next) => {
          setStatus(next);
          setPage(1);
        }}
        search={search}
        setSearch={(next) => {
          setSearch(next);
          setPage(1);
        }}
      />

      {ordersQuery.isLoading ? (
        <div role="status" aria-label="Loading orders" className="space-y-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-16 animate-pulse rounded-xl bg-[#f3e9d2]" />
          ))}
        </div>
      ) : ordersQuery.error && !ordersQuery.data ? (
        <div role="alert" className="py-10 text-center text-sm text-rose-600">
          <p>{getErrorMessage(ordersQuery.error)}</p>
          <button
            type="button"
            onClick={() => ordersQuery.refetch()}
            className="mt-3 rounded-lg border border-rose-200 px-4 py-2 font-semibold"
          >
            Try again
          </button>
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
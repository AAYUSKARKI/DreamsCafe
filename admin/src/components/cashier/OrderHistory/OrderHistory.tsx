import { useEffect, useMemo, useState } from "react";
import type { DateFilter, Order } from "../../../types/order";
import { api } from "../../../services/api";
import { isSameDay } from "../../../utils";
import OrderFilters from "./OrderFilters";
import OrderTable from "./OrderTable";
import Pagination from "./Pagination";

const ITEMS_PER_PAGE = 6;

export default function OrderHistory() {
  const [filter, setFilter] = useState<DateFilter>("Today");
  const [page, setPage] = useState(1);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadOrders = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const [orderResponse, menuItems] = await Promise.all([
          api.orders.list({ limit: 50, page: 1 }),
          api.menuItems.list(),
        ]);
        if (!active) return;
        const menuLookup = new Map(
          menuItems.map((item) => [item.id, item.name])
        );
        const mappedOrders: Order[] = orderResponse.data.map((order) => ({
          id: order.id,
          shortId: order.shortId,
          status: order.status,
          createdAt: order.createdAt,
          total: Number(order.grandTotal),
          items: order.items.map((item) => ({
            name: menuLookup.get(item.menuItemId) ?? "Menu Item",
            qty: item.quantity,
          })),
        }));
        setOrders(mappedOrders);
      } catch (err) {
        if (!active) return;
        console.error("Failed to load cashier orders", err);
        setError("Unable to load orders. Please try again.");
      } finally {
        if (active) setIsLoading(false);
      }
    };
    loadOrders();
    return () => {
      active = false;
    };
  }, []);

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

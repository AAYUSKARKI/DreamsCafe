import { useEffect, useMemo, useState } from "react";
import { Filter, Search } from "lucide-react";
import { api } from "../../../services/api";
import type { Order, OrderStatus, PaymentStatus } from "../../../types/api";
import useDebouncedValue from "../../../hooks/useDebouncedValue";
import DeliveryFiltersPanel from "./DeliveryFiltersPanel";
import DeliveryOrdersGrid from "./DeliveryOrdersGrid";

const statusFilters: Array<OrderStatus | "ALL"> = [
  "ALL",
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "ON_THE_WAY",
];

const statusOptions: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "ON_THE_WAY",
  "COMPLETED",
  "CANCELLED",
];

const paymentFilters: Array<PaymentStatus | "ALL"> = [
  "ALL",
  "PAID",
  "UNPAID",
  "REFUNDED",
];
type DateFilter = "Today" | "Yesterday" | "1 Week";
const dateFilters: DateFilter[] = ["Today", "Yesterday", "1 Week"];

export default function FoodDeliveryOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [status, setStatus] = useState<OrderStatus | "ALL">("ALL");
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus | "ALL">(
    "ALL"
  );
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [dateFilter, setDateFilter] = useState<DateFilter>("Today");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const debouncedSearch = useDebouncedValue(search, 300);

  const { from, to } = useMemo(() => {
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);
    const weekAgo = new Date();
    weekAgo.setDate(today.getDate() - 6);

    const startOfDay = (value: Date) =>
      new Date(value.getFullYear(), value.getMonth(), value.getDate());
    const endOfDay = (value: Date) =>
      new Date(
        value.getFullYear(),
        value.getMonth(),
        value.getDate(),
        23,
        59,
        59,
        999
      );

    if (dateFilter === "Today") {
      return {
        from: startOfDay(today).toISOString(),
        to: endOfDay(today).toISOString(),
      };
    }
    if (dateFilter === "Yesterday") {
      return {
        from: startOfDay(yesterday).toISOString(),
        to: endOfDay(yesterday).toISOString(),
      };
    }
    return {
      from: startOfDay(weekAgo).toISOString(),
      to: endOfDay(today).toISOString(),
    };
  }, [dateFilter]);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setError(null);
    api.orders
      .list({
        status: status === "ALL" ? undefined : status,
        source: "DELIVERY",
        paymentStatus: paymentStatus === "ALL" ? undefined : paymentStatus,
        search: debouncedSearch,
        from,
        to,
        sortBy: "createdAt",
        sortOrder: "desc",
        limit: 8,
        page: 1,
      })
      .then((response) => {
        if (!active) return;
        setOrders(response.data);
      })
      .catch((err) => {
        if (!active) return;
        console.error("Failed to load delivery orders", err);
        setError("Unable to load delivery orders. Please try again.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [status, paymentStatus, debouncedSearch, from, to]);

  const handleStatusChange = async (order: Order, nextStatus: OrderStatus) => {
    if (order.status === nextStatus) return;
    setUpdatingId(order.id);
    try {
      const updated = await api.orders.updateStatus(order.id, nextStatus);
      if (!updated) return;
      setOrders((prev) => {
        if (status !== "ALL" && updated.status !== status) {
          return prev.filter((entry) => entry.id !== order.id);
        }
        return prev.map((entry) =>
          entry.id === order.id ? { ...entry, status: updated.status } : entry
        );
      });
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Food Delivery Orders
          </h2>
          <p className="text-sm text-slate-500">
            Monitor delivery pipeline and assign riders.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search order, phone, address"
              className="pl-8 pr-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-amber-200"
            />
          </div>
          <button className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white flex items-center gap-2 text-slate-600 hover:bg-slate-50">
            <Filter size={14} />
            Filters
          </button>
        </div>
      </div>

      <DeliveryFiltersPanel
        dateFilters={dateFilters}
        dateFilter={dateFilter}
        onDateChange={setDateFilter}
        statusFilters={statusFilters}
        status={status}
        onStatusChange={setStatus}
        paymentFilters={paymentFilters}
        paymentStatus={paymentStatus}
        onPaymentChange={setPaymentStatus}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <DeliveryOrdersGrid
          orders={orders}
          isLoading={isLoading}
          error={error}
          updatingId={updatingId}
          statusOptions={statusOptions}
          onStatusChange={handleStatusChange}
        />
      </div>
    </div>
  );
}

import { useEffect, useMemo, useState } from "react";
import { api } from "../../../services/api";
import type { Order, OrderStatus, PaymentStatus } from "../../../types/api";
import useDebouncedValue from "../../../hooks/useDebouncedValue";
import OrderHistoryFilters from "./OrderHistoryFilters";
import OrderHistoryTable from "./OrderHistoryTable";

const allowedStatuses: OrderStatus[] = ["COMPLETED", "CANCELLED"];
const statusFilters: Array<OrderStatus | "ALL"> = ["ALL", ...allowedStatuses];

const paymentFilters: Array<PaymentStatus | "ALL"> = [
  "ALL",
  "PAID",
  "UNPAID",
  "REFUNDED",
];
type DateFilter = "Today" | "Yesterday" | "1 Week";
const dateFilters: DateFilter[] = ["Today", "Yesterday", "1 Week"];
const paymentLabel = (value: PaymentStatus) =>
  value === "UNPAID" ? "PENDING" : value;

export default function OrderHistory() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [status, setStatus] = useState<OrderStatus | "ALL">("ALL");
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus | "ALL">(
    "ALL"
  );
  const [search, setSearch] = useState("");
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
        paymentStatus: paymentStatus === "ALL" ? undefined : paymentStatus,
        search: debouncedSearch,
        from,
        to,
        sortBy: "createdAt",
        sortOrder: "desc",
        limit: 10,
        page: 1,
      })
      .then((response) => {
        if (!active) return;
        setOrders(
          response.data.filter((order) =>
            allowedStatuses.includes(order.status)
          )
        );
      })
      .catch((err) => {
        if (!active) return;
        console.error("Failed to load order history", err);
        setError("Unable to load order history. Please try again.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [status, paymentStatus, debouncedSearch, from, to]);

  const formatItems = (items: Order["items"]) => {
    const labels = items.map(
      (item) => `${item.name ?? "Item"} x${item.quantity}`
    );
    const preview = labels.slice(0, 3).join(", ");
    if (!preview) {
      return `${items.length} items`;
    }
    if (labels.length <= 3) {
      return preview;
    }
    return `${preview} +${labels.length - 3} more`;
  };

  return (
    <div className="space-y-6">
      <OrderHistoryFilters
        dateFilters={dateFilters}
        dateFilter={dateFilter}
        onDateChange={setDateFilter}
        search={search}
        onSearchChange={setSearch}
        statusFilters={statusFilters}
        status={status}
        onStatusChange={setStatus}
        paymentFilters={paymentFilters}
        paymentStatus={paymentStatus}
        onPaymentChange={setPaymentStatus}
        paymentLabel={paymentLabel}
      />

      <OrderHistoryTable
        orders={orders}
        isLoading={isLoading}
        error={error}
        formatItems={formatItems}
        paymentLabel={paymentLabel}
      />
    </div>
  );
}

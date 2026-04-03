import { useState } from "react";
import type { Order, OrderStatus, PaymentStatus } from "../../../types/api";
import useDebouncedValue from "../../../hooks/useDebouncedValue";
import {
  defaultOrderDateFilters,
  useOrderDateRange,
} from "../../../hooks/useOrderDateRange";
import { usePaginatedOrders } from "../../../hooks/usePaginatedOrders";
import OrderHistoryFilters from "./OrderHistoryFilters";
import OrderHistoryTable from "./OrderHistoryTable";

const statusFilters: Array<OrderStatus | "ALL"> = [
  "ALL",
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
const paymentLabel = (value: PaymentStatus) =>
  value === "UNPAID" ? "PENDING" : value;
const pageSize = 10;

export default function OrderHistory() {
  const [status, setStatus] = useState<OrderStatus | "ALL">("ALL");
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus | "ALL">(
    "ALL"
  );
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebouncedValue(search, 300);
  const { dateFilter, setDateFilter, from, to } = useOrderDateRange();

  const { orders, isLoading, isRefreshing, error } = usePaginatedOrders({
    status: status === "ALL" ? undefined : status,
    paymentStatus: paymentStatus === "ALL" ? undefined : paymentStatus,
    search: debouncedSearch || undefined,
    from,
    to,
    page,
    limit: pageSize,
  });
  const isSearchPending = search !== debouncedSearch;

  const formatItems = (items: Order["items"]) => {
    const labels = items.map(
      (item) =>
        `${item.name ?? item.menuItem?.name ?? "Item"} x${item.quantity}`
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
        dateFilters={defaultOrderDateFilters}
        dateFilter={dateFilter}
        onDateChange={(value) => {
          setDateFilter(value);
          setPage(1);
        }}
        search={search}
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        statusFilters={statusFilters}
        status={status}
        onStatusChange={(value) => {
          setStatus(value);
          setPage(1);
        }}
        paymentFilters={paymentFilters}
        paymentStatus={paymentStatus}
        onPaymentChange={(value) => {
          setPaymentStatus(value);
          setPage(1);
        }}
        paymentLabel={paymentLabel}
        isRefreshing={isRefreshing}
        isSearchPending={isSearchPending}
      />

      <OrderHistoryTable
        orders={orders.data}
        meta={orders.meta}
        currentPage={page}
        isLoading={isLoading}
        isRefreshing={isRefreshing}
        error={error}
        formatItems={formatItems}
        paymentLabel={paymentLabel}
        onPageChange={setPage}
      />
    </div>
  );
}

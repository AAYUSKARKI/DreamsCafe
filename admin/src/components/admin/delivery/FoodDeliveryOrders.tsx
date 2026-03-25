import { useState } from "react";
import type { Order, OrderStatus, PaymentStatus } from "../../../types/api";
import { api } from "../../../services/api";
import useDebouncedValue from "../../../hooks/useDebouncedValue";
import {
  defaultOrderDateFilters,
  useOrderDateRange,
} from "../../../hooks/useOrderDateRange";
import { usePaginatedOrders } from "../../../hooks/usePaginatedOrders";
import PageHeader from "../../common/PageHeader";
import SearchField from "../../common/SearchField";
import { handleError } from "../../../utils/errorHandler";
import { notifyOrder } from "../../../utils/notificationHandler";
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
const pageSize = 8;

export default function FoodDeliveryOrders() {
  const [status, setStatus] = useState<OrderStatus | "ALL">("ALL");
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus | "ALL">(
    "ALL"
  );
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [refreshToken, setRefreshToken] = useState(0);
  const debouncedSearch = useDebouncedValue(search, 300);
  const { dateFilter, setDateFilter, from, to } = useOrderDateRange();

  const { orders, isLoading, error } = usePaginatedOrders({
    status: status === "ALL" ? undefined : status,
    source: "DELIVERY",
    paymentStatus: paymentStatus === "ALL" ? undefined : paymentStatus,
    search: debouncedSearch || undefined,
    from,
    to,
    page,
    limit: pageSize,
    refreshToken,
  });

  const handleStatusChange = async (order: Order, nextStatus: OrderStatus) => {
    if (order.status === nextStatus) return;
    setUpdatingId(order.id);
    try {
      const updated = await api.orders.updateStatus(order.id, nextStatus);
      if (!updated) {
        notifyOrder.error("Status update failed. Please try again.");
        return;
      }
      notifyOrder.statusChanged(nextStatus.replace(/_/g, " "));
      setRefreshToken((current) => current + 1);
    } catch (error) {
      const errorMsg = handleError("Status update", error);
      notifyOrder.error(errorMsg);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Food Delivery Orders"
        description="Monitor the delivery pipeline and keep status changes moving."
        actions={
          <>
            <SearchField
              value={search}
              onChange={(value) => {
                setSearch(value);
                setPage(1);
              }}
              placeholder="Search order, phone, address"
            />
            {/* <button className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white flex items-center gap-2 text-slate-600 hover:bg-slate-50">
              <Filter size={14} />
              Filters
            </button> */}
          </>
        }
      />

      <DeliveryFiltersPanel
        dateFilters={defaultOrderDateFilters}
        dateFilter={dateFilter}
        onDateChange={(value) => {
          setDateFilter(value);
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
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <DeliveryOrdersGrid
          orders={orders.data}
          meta={orders.meta}
          currentPage={page}
          isLoading={isLoading}
          error={error}
          updatingId={updatingId}
          statusOptions={statusOptions}
          onStatusChange={handleStatusChange}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}

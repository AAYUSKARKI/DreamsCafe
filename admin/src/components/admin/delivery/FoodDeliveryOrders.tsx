import { useEffect, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { OrderStatus, PaymentStatus } from "../../../types/api";
import { api } from "../../../services/api";
import useDebouncedValue from "../../../hooks/useDebouncedValue";
import {
  defaultOrderDateFilters,
  useOrderDateRange,
} from "../../../hooks/useOrderDateRange";
import { usePaginatedOrders } from "../../../hooks/usePaginatedOrders";
import { queryKeys } from "../../../lib/queryClient";
import { invalidateAndBroadcast } from "../../../lib/queryBroadcast";
import PageHeader from "../../common/PageHeader";
import SearchField from "../../common/SearchField";
import { handleError } from "../../../utils/errorHandler";
import { notifyOrder } from "../../../utils/notificationHandler";
import DeliveryFiltersPanel from "./DeliveryFiltersPanel";
import DeliveryOrdersGrid from "./DeliveryOrdersGrid";
import type { AdminOrder } from "./OrderFlow";

const statusFilters: Array<OrderStatus | "ALL"> = [
  "ALL",
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "ON_THE_WAY",
];

const paymentFilters: Array<PaymentStatus | "ALL"> = [
  "ALL",
  "PAID",
  "UNPAID",
  "REFUNDED",
];
const pageSize = 9;

// A short chime; browsers allow it once the page has been clicked
function chime() {
  try {
    const audio = new AudioContext();
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    tone.frequency.value = 880;
    volume.gain.setValueAtTime(0.2, audio.currentTime);
    volume.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.6);
    tone.connect(volume).connect(audio.destination);
    tone.onended = () => audio.close();
    tone.start();
    tone.stop(audio.currentTime + 0.6);
  } catch {
    // No sound support; the red badge still shows
  }
}

export default function FoodDeliveryOrders() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<OrderStatus | "ALL">("ALL");
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus | "ALL">(
    "ALL"
  );
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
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
    refetchInterval: 15_000,
  });

  // Live totals for the tabs, whichever tab is open
  const base = { source: "DELIVERY" as const, from, to, page: 1, limit: 1, refetchInterval: 15_000 };
  const pending = usePaginatedOrders({ ...base, status: "PENDING" });
  const confirmed = usePaginatedOrders({ ...base, status: "CONFIRMED" });
  const preparing = usePaginatedOrders({ ...base, status: "PREPARING" });
  const onTheWay = usePaginatedOrders({ ...base, status: "ON_THE_WAY" });
  const counts = {
    PENDING: pending.orders.meta.total,
    CONFIRMED: confirmed.orders.meta.total,
    PREPARING: preparing.orders.meta.total,
    ON_THE_WAY: onTheWay.orders.meta.total,
  };

  // Ring when a new order arrives, not when the date filter changes
  const lastPending = useRef<{ date: string; total: number } | null>(null);
  useEffect(() => {
    if (pending.isLoading) return;
    const last = lastPending.current;
    if (last && last.date === dateFilter && counts.PENDING > last.total) chime();
    lastPending.current = { date: dateFilter, total: counts.PENDING };
  }, [counts.PENDING, pending.isLoading, dateFilter]);

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) =>
      api.orders.updateStatus(id, status),
    onSuccess: (_updated, variables) =>
      notifyOrder.statusChanged(variables.status.replace(/_/g, " ")),
    // Refresh after errors too: someone else may have changed the order
    onSettled: () =>
      Promise.all([
        invalidateAndBroadcast(queryClient, queryKeys.orders.all),
        invalidateAndBroadcast(queryClient, queryKeys.orderStats.all),
        invalidateAndBroadcast(queryClient, queryKeys.reports.all),
      ]),
  });

  const handleStatusChange = async (order: AdminOrder, nextStatus: OrderStatus) => {
    if (order.status === nextStatus) return;
    setUpdatingId(order.id);
    try {
      const updated = await updateStatusMutation.mutateAsync({
        id: order.id,
        status: nextStatus,
      });
      if (!updated) {
        notifyOrder.error("Status update failed. Please try again.");
        return;
      }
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
        description="New orders ring and appear here. Tap a customer for full details."
        actions={
          <>
            <SearchField
              value={search}
              onChange={(value) => {
                setSearch(value);
                setPage(1);
              }}
              placeholder="Search order no. or phone"
            />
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
        counts={counts}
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

      <DeliveryOrdersGrid
        orders={orders.data}
        meta={orders.meta}
        currentPage={page}
        isLoading={isLoading}
        error={error}
        updatingId={updatingId}
        onStatusChange={handleStatusChange}
        onPageChange={setPage}
      />
    </div>
  );
}
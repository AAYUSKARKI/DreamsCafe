import { useState } from "react";
import { AnimatePresence } from "motion/react";
import type { OrderStatus, Paginated } from "../../../types/api";
import PaginationBar from "../../common/PaginationBar";
import StatePanel from "../../common/StatePanel";
import DeliveryOrderCard from "./DeliveryOrderCard";
import OrderDrawer from "./OrderDrawer";
import type { AdminOrder } from "./OrderFlow";

interface DeliveryOrdersGridProps {
  orders: AdminOrder[];
  meta: Paginated<AdminOrder>["meta"];
  currentPage: number;
  isLoading: boolean;
  error: string | null;
  updatingId: string | null;
  onStatusChange: (order: AdminOrder, nextStatus: OrderStatus) => void;
  onPageChange: (page: number) => void;
}

export default function DeliveryOrdersGrid({
  orders,
  meta,
  currentPage,
  isLoading,
  error,
  updatingId,
  onStatusChange,
  onPageChange,
}: DeliveryOrdersGridProps) {
  const [openId, setOpenId] = useState<string | null>(null);
  // Closes by itself if the order leaves the current filter
  const selected = orders.find((order) => order.id === openId);

  if (isLoading) {
    return (
      <div role="status" aria-label="Loading delivery orders" className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-80 animate-pulse rounded-2xl bg-slate-100" />
        ))}
      </div>
    );
  }

  // A failed background refresh should not wipe the orders already on screen
  if (error && orders.length === 0) {
    return <StatePanel title={error} tone="error" />;
  }

  if (orders.length === 0) {
    return <StatePanel title="No delivery orders here right now." />;
  }

  return (
    <div className="space-y-4">
      {error && (
        <p role="alert" className="rounded-xl bg-amber-50 p-3 text-sm font-medium text-amber-800">
          Can’t refresh. These orders may be out of date.
        </p>
      )}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {orders.map((order) => (
            <DeliveryOrderCard
              key={order.id}
              order={order}
              updating={updatingId === order.id}
              onStatusChange={onStatusChange}
              onOpen={setOpenId}
            />
          ))}
        </AnimatePresence>
      </div>

      <PaginationBar
        currentPage={currentPage}
        totalPages={meta.totalPages}
        startIndex={(currentPage - 1) * meta.limit + 1}
        endIndex={Math.min(currentPage * meta.limit, meta.total)}
        totalItems={meta.total}
        onPageChange={onPageChange}
      />

      <AnimatePresence>
        {selected && (
          <OrderDrawer
            key={selected.id}
            order={selected}
            updating={updatingId === selected.id}
            onStatusChange={onStatusChange}
            onClose={() => setOpenId(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
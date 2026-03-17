import type { Order, OrderStatus } from "../../../types/api";
import DeliveryOrderCard from "./DeliveryOrderCard";

interface DeliveryOrdersGridProps {
  orders: Order[];
  isLoading: boolean;
  error: string | null;
  updatingId: string | null;
  statusOptions: OrderStatus[];
  onStatusChange: (order: Order, nextStatus: OrderStatus) => void;
}

export default function DeliveryOrdersGrid({
  orders,
  isLoading,
  error,
  updatingId,
  statusOptions,
  onStatusChange,
}: DeliveryOrdersGridProps) {
  if (isLoading) {
    return (
      <div className="col-span-full bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-500">
        Loading delivery orders...
      </div>
    );
  }

  if (error) {
    return (
      <div className="col-span-full bg-white border border-rose-200 rounded-2xl p-8 text-center text-sm text-rose-500">
        {error}
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="col-span-full bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-500">
        No delivery orders found for the selected filters.
      </div>
    );
  }

  return (
    <>
      {orders.map((order) => (
        <DeliveryOrderCard
          key={order.id}
          order={order}
          statusOptions={statusOptions}
          updating={updatingId === order.id}
          onStatusChange={onStatusChange}
        />
      ))}
    </>
  );
}

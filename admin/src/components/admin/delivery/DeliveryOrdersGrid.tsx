import type {
  Order,
  OrderStatus,
  Paginated,
  PaymentStatus,
} from "../../../types/api";
import PaginationBar from "../../common/PaginationBar";
import StatePanel from "../../common/StatePanel";
import DeliveryOrderCard from "./DeliveryOrderCard";

interface DeliveryOrdersGridProps {
  orders: Order[];
  meta: Paginated<Order>["meta"];
  currentPage: number;
  isLoading: boolean;
  error: string | null;
  updatingStatusId: string | null;
  updatingPaymentId: string | null;
  statusOptions: OrderStatus[];
  getPaymentStatusOptions: (order: Order) => PaymentStatus[];
  onStatusChange: (order: Order, nextStatus: OrderStatus) => void;
  onPaymentStatusChange: (order: Order, nextStatus: PaymentStatus) => void;
  onPageChange: (page: number) => void;
}

export default function DeliveryOrdersGrid({
  orders,
  meta,
  currentPage,
  isLoading,
  error,
  updatingStatusId,
  updatingPaymentId,
  statusOptions,
  getPaymentStatusOptions,
  onStatusChange,
  onPaymentStatusChange,
  onPageChange,
}: DeliveryOrdersGridProps) {
  if (isLoading) {
    return <StatePanel title="Loading delivery orders..." tone="loading" />;
  }

  if (error) {
    return <StatePanel title={error} tone="error" />;
  }

  if (orders.length === 0) {
    return <StatePanel title="No delivery orders found for the selected filters." />;
  }

  const startIndex =
    meta.total === 0 ? 0 : (currentPage - 1) * meta.limit + 1;
  const endIndex = Math.min(currentPage * meta.limit, meta.total);

  return (
    <div className="col-span-full rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="grid gap-4 p-4 lg:grid-cols-2">
        {orders.map((order) => (
          <DeliveryOrderCard
            key={order.id}
            order={order}
            statusOptions={statusOptions}
            paymentStatusOptions={getPaymentStatusOptions(order)}
            isStatusUpdating={updatingStatusId === order.id}
            isPaymentUpdating={updatingPaymentId === order.id}
            onStatusChange={onStatusChange}
            onPaymentStatusChange={onPaymentStatusChange}
          />
        ))}
      </div>
      <PaginationBar
        currentPage={currentPage}
        totalPages={meta.totalPages}
        startIndex={startIndex}
        endIndex={endIndex}
        totalItems={meta.total}
        onPageChange={onPageChange}
      />
    </div>
  );
}

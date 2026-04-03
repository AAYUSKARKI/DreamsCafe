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
  isRefreshing: boolean;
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
  isRefreshing,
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
    <div className="relative col-span-full rounded-2xl border border-slate-200 bg-white shadow-sm">
      {isRefreshing ? (
        <div className="pointer-events-none absolute inset-0 z-10 bg-white/45 backdrop-blur-[1px]">
          <div className="flex justify-end p-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-white/95 px-3 py-1.5 text-xs font-semibold text-amber-900 shadow-sm">
              <div className="app-loader app-loader--sm" aria-hidden="true">
                <span className="app-loader__dot" />
                <span className="app-loader__dot" />
                <span className="app-loader__dot" />
              </div>
              <span>Refreshing delivery orders</span>
            </div>
          </div>
        </div>
      ) : null}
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

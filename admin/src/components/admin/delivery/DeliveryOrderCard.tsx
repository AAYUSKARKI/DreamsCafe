import { MapPin, Phone } from "lucide-react";
import type { Order, OrderStatus, PaymentStatus } from "../../../types/api";
import StatusBadge from "../../common/StatusBadge";

interface DeliveryOrderCardProps {
  order: Order;
  statusOptions: OrderStatus[];
  paymentStatusOptions: PaymentStatus[];
  isStatusUpdating: boolean;
  isPaymentUpdating: boolean;
  onStatusChange: (order: Order, nextStatus: OrderStatus) => void;
  onPaymentStatusChange: (order: Order, nextStatus: PaymentStatus) => void;
}

export default function DeliveryOrderCard({
  order,
  statusOptions,
  paymentStatusOptions,
  isStatusUpdating,
  isPaymentUpdating,
  onStatusChange,
  onPaymentStatusChange,
}: DeliveryOrderCardProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm hover:border-amber-200 transition">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-900">
            Order #{order.shortId}
          </p>
          <p className="text-xs text-slate-500">
            {new Date(order.createdAt).toLocaleString("en-US", {
              hour: "numeric",
              minute: "2-digit",
              day: "2-digit",
              month: "short",
            })}
          </p>
        </div>
        <p className="text-sm font-semibold text-slate-900 sm:text-right">
          NPR {Number(order.grandTotal).toFixed(2)}
        </p>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="space-y-2 text-xs text-slate-600">
          <span className="flex items-center gap-2">
            <Phone size={12} />
            {order.phone}
          </span>
          <span className="flex items-center gap-2">
            <MapPin size={12} />
            {order.address}
          </span>
        </div>

        <div className="flex flex-col gap-2 sm:items-end">
          <div className="flex flex-wrap items-center gap-2 sm:justify-end">
            <StatusBadge label={order.status} />
            <StatusBadge label={order.paymentStatus} />
          </div>
          <p className="text-xs text-slate-500">{order.paymentMethod}</p>
        </div>
      </div>

      <div className="mt-4 space-y-3 border-t border-slate-100 pt-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">Update Status</p>
          <select
            value={order.status}
            onChange={(event) =>
              onStatusChange(order, event.target.value as OrderStatus)
            }
            disabled={isStatusUpdating}
            className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs text-slate-600 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {statusOptions.map((statusOption) => (
              <option key={statusOption} value={statusOption}>
                {statusOption.replace(/_/g, " ")}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">Update Payment</p>
          <select
            value={order.paymentStatus}
            onChange={(event) =>
              onPaymentStatusChange(order, event.target.value as PaymentStatus)
            }
            disabled={isPaymentUpdating || paymentStatusOptions.length === 1}
            className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs text-slate-600 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {paymentStatusOptions.map((paymentStatusOption) => (
              <option key={paymentStatusOption} value={paymentStatusOption}>
                {paymentStatusOption.replace(/_/g, " ")}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}

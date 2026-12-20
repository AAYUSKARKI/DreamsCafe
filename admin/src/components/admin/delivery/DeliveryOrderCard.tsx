import { MapPin, Phone } from "lucide-react";
import type { Order, OrderStatus } from "../../../types/api";
import StatusBadge from "../../common/StatusBadge";

interface DeliveryOrderCardProps {
  order: Order;
  statusOptions: OrderStatus[];
  updating: boolean;
  onStatusChange: (order: Order, nextStatus: OrderStatus) => void;
}

export default function DeliveryOrderCard({
  order,
  statusOptions,
  updating,
  onStatusChange,
}: DeliveryOrderCardProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm hover:border-amber-200 transition">
      <div className="flex items-start justify-between gap-3">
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
        <p className="text-sm font-semibold text-slate-900">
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
          <div className="flex items-center gap-2">
            <StatusBadge label={order.status} />
            <StatusBadge label={order.paymentStatus} />
          </div>
          <p className="text-xs text-slate-500">{order.paymentMethod}</p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
        <p className="text-xs text-slate-500">Update Status</p>
        <select
          value={order.status}
          onChange={(event) =>
            onStatusChange(order, event.target.value as OrderStatus)
          }
          disabled={updating}
          className="text-xs border border-slate-200 rounded-lg px-2 py-1 bg-white text-slate-600"
        >
          {statusOptions.map((statusOption) => (
            <option key={statusOption} value={statusOption}>
              {statusOption.replace(/_/g, " ")}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

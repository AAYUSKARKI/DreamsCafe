import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { MapPin, Phone } from "lucide-react";
import type { Order, OrderStatus } from "../../../types/api";
import { api } from "../../../services/api";
import { queryKeys } from "../../../lib/queryClient";
import { invalidateAndBroadcast } from "../../../lib/queryBroadcast";
import { handleError } from "../../../utils/errorHandler";
import { notifyOrder } from "../../../utils/notificationHandler";
import StatusBadge from "../../common/StatusBadge";

interface DeliveryOrderCardProps {
  order: Order;
  statusOptions: OrderStatus[];
  updating: boolean;
  onStatusChange: (order: Order, nextStatus: OrderStatus) => void;
}

// Must match NEXT_STATUS in orderService.ts
const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  PENDING: "CONFIRMED",
  CONFIRMED: "PREPARING",
  PREPARING: "ON_THE_WAY",
  ON_THE_WAY: "COMPLETED",
};

const button =
  "px-3 py-1 text-xs font-semibold rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50";

export default function DeliveryOrderCard({
  order,
  statusOptions,
  updating,
  onStatusChange,
}: DeliveryOrderCardProps) {
  const [discount, setDiscount] = useState("");
  const queryClient = useQueryClient();

  const action = useMutation({
    mutationFn: (run: () => Promise<Order>) => run(),
    onSuccess: () => setDiscount(""),
    onError: (error) => notifyOrder.error(handleError("Order update", error)),
    // Refresh after errors too: someone else may have changed the order
    onSettled: () =>
      Promise.all([
        invalidateAndBroadcast(queryClient, queryKeys.orders.all),
        invalidateAndBroadcast(queryClient, queryKeys.orderStats.all),
        invalidateAndBroadcast(queryClient, queryKeys.reports.all),
      ]),
  });

  const busy = updating || action.isPending;
  const open = order.status !== "COMPLETED" && order.status !== "CANCELLED";
  const paid = order.paymentStatus === "PAID";
  const unpaid = order.paymentStatus === "UNPAID";

  // Current status, the next step, and Cancel if nothing has been paid
  const allowed = statusOptions.filter(
    (s) =>
      s === order.status ||
      (open && s === NEXT_STATUS[order.status]) ||
      (open && !paid && s === "CANCELLED"),
  );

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
        <div className="text-right">
          <p className="text-sm font-semibold text-slate-900">
            NPR {Number(order.grandTotal).toFixed(2)}
          </p>
          {Number(order.discount) > 0 && (
            <p className="text-xs text-emerald-600">
              Discount NPR {Number(order.discount).toFixed(2)}
            </p>
          )}
        </div>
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

      <ul className="mt-3 border-t border-slate-100 pt-3 space-y-1">
        {order.items.map((item) => (
          <li key={item.id} className="text-xs text-slate-700">
            {item.quantity}x {item.itemName}
            {item.variantName && ` (${item.variantName})`}
            {item.notes && <p className="text-amber-800">Note: {item.notes}</p>}
          </li>
        ))}
      </ul>

      {order.orderNote && (
        <p className="mt-2 text-xs text-amber-800">Order note: {order.orderNote}</p>
      )}

      {open && unpaid && (
        <div className="mt-3 flex gap-2">
          <input
            type="number"
            min="0"
            step="0.01"
            value={discount}
            onChange={(e) => setDiscount(e.target.value)}
            placeholder="Discount (NPR)"
            className="min-w-0 flex-1 text-xs border border-slate-200 rounded-lg px-2 py-1"
          />
          <button
            className={button}
            disabled={busy || discount === "" || Number(discount) < 0}
            onClick={() =>
              action.mutate(() =>
                api.orders.applyDiscount(order.id, { discount: Number(discount) }),
              )
            }
          >
            Apply
          </button>
        </div>
      )}

      {((unpaid && order.status !== "CANCELLED") || paid) && (
        <div className="mt-3 flex gap-2">
          {unpaid && (
            <button
              className={button}
              disabled={busy}
              onClick={() => {
                if (window.confirm(`Payment received for order #${order.shortId}?`)) {
                  action.mutate(() => api.orders.pay(order.id));
                }
              }}
            >
              Mark as paid
            </button>
          )}
          {paid && (
            <button
              className={`${button} text-rose-600`}
              disabled={busy}
              onClick={() => {
                if (window.confirm(`Refund and cancel order #${order.shortId}?`)) {
                  action.mutate(() => api.orders.refund(order.id));
                }
              }}
            >
              Refund
            </button>
          )}
        </div>
      )}

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
        <p className="text-xs text-slate-500">Update Status</p>
        <select
          value={order.status}
          onChange={(event) =>
            onStatusChange(order, event.target.value as OrderStatus)
          }
          disabled={busy || !open}
          className="text-xs border border-slate-200 rounded-lg px-2 py-1 bg-white text-slate-600"
        >
          {allowed.map((statusOption) => (
            <option key={statusOption} value={statusOption}>
              {statusOption.replace(/_/g, " ")}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
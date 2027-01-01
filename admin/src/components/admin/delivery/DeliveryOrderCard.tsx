import { motion } from "motion/react";
import { ChevronRight, Clock, Loader2, MapPin, Phone, QrCode } from "lucide-react";
import type { OrderStatus } from "../../../types/api";
import { api } from "../../../services/api";
import {
  ConfirmButton,
  NEXT_STEP,
  STATUS_LABEL,
  STATUS_STYLE,
  customerName,
  isOpen,
  minutesSince,
  money,
  orderTime,
  useOrderAction,
  type AdminOrder,
} from "./OrderFlow";

interface DeliveryOrderCardProps {
  order: AdminOrder;
  updating: boolean;
  onStatusChange: (order: AdminOrder, nextStatus: OrderStatus) => void;
  onOpen: (id: string) => void;
}

export default function DeliveryOrderCard({ order, updating, onStatusChange, onOpen }: DeliveryOrderCardProps) {
  const action = useOrderAction();
  const busy = updating || action.isPending;
  const next = NEXT_STEP[order.status];
  const unpaid = order.paymentStatus === "UNPAID";
  const waiting = minutesSince(order.createdAt);
  const late = isOpen(order.status) && waiting >= 45;
  const checkQr = unpaid && order.paymentMethod === "QR" && order.status !== "CANCELLED";
  const collect = unpaid && (order.status === "ON_THE_WAY" || order.status === "COMPLETED");

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={`flex flex-col rounded-2xl border bg-white p-4 shadow-sm ${
        order.status === "PENDING" ? "border-rose-300 ring-4 ring-rose-100" : "border-slate-200"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${STATUS_STYLE[order.status]}`}>
          {STATUS_LABEL[order.status]}
        </span>
        <span className={`flex items-center gap-1 text-xs ${late ? "font-bold text-rose-600" : "text-slate-500"}`}>
          <Clock size={12} />
          {isOpen(order.status) && waiting < 180 ? `${waiting} min ago` : orderTime(order.createdAt)}
        </span>
      </div>

      <button type="button" onClick={() => onOpen(order.id)} className="mt-3 flex items-start gap-3 text-left">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-slate-900 text-sm font-bold text-white">
          {customerName(order).charAt(0).toUpperCase()}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold text-slate-900">{customerName(order)}</span>
          <span className="block truncate text-xs text-slate-500">{order.user?.email}</span>
          <span className="block text-xs text-slate-400">Order #{order.shortId}</span>
        </span>
        <ChevronRight size={18} className="text-slate-400" />
      </button>

      <div className="mt-3 space-y-1.5 text-sm text-slate-600">
        <a href={`tel:${order.phone}`} className="flex items-center gap-2 font-medium hover:underline">
          <Phone size={14} className="shrink-0" /> {order.phone}
        </a>
        <p className="flex items-start gap-2">
          <MapPin size={14} className="mt-0.5 shrink-0" /> {order.address}
        </p>
      </div>

      <ul className="my-3 flex-1 space-y-1 rounded-xl bg-slate-50 p-3 text-sm text-slate-800">
        {order.items.map((item) => (
          <li key={item.id}>
            <b>{item.quantity}×</b> {item.itemName}
            {item.variantName && ` (${item.variantName})`}
            {item.notes && <p className="text-xs font-medium text-amber-700">Note: {item.notes}</p>}
          </li>
        ))}
        {order.orderNote && <li className="text-xs font-medium text-amber-700">Order note: {order.orderNote}</li>}
      </ul>

      <div className="flex items-center justify-between">
        <p className="text-lg font-bold text-slate-900">{money(order.grandTotal)}</p>
        <span className={`rounded-full px-2 py-1 text-xs font-semibold ${unpaid ? "bg-amber-50 text-amber-800" : "bg-emerald-50 text-emerald-700"}`}>
          {order.paymentMethod} · {order.paymentStatus}
        </span>
      </div>

      {checkQr && (
        <p className="mt-2 flex items-center gap-2 text-xs font-semibold text-amber-800">
          <QrCode size={14} /> Check the QR payment arrived before cooking
        </p>
      )}

      {(next || checkQr || collect) && (
        <div className="mt-3 flex flex-wrap gap-2">
          {(checkQr || collect) && (
            <ConfirmButton disabled={busy} confirmText="Tap to confirm" onConfirm={() => action.mutate(() => api.orders.pay(order.id))}>
              Mark paid
            </ConfirmButton>
          )}
          {next && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              disabled={busy}
              onClick={() => onStatusChange(order, next.status)}
              className="flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-amber-900 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60"
            >
              {updating && <Loader2 size={16} className="animate-spin" />}
              {next.action}
            </motion.button>
          )}
        </div>
      )}
    </motion.article>
  );
}
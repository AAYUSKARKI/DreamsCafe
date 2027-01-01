import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Mail, MapPin, Phone, X } from "lucide-react";
import type { OrderStatus } from "../../../types/api";
import { api } from "../../../services/api";
import {
  ConfirmButton,
  NEXT_STEP,
  STATUS_LABEL,
  STATUS_STYLE,
  customerName,
  isOpen,
  money,
  orderTime,
  useOrderAction,
  type AdminOrder,
} from "./OrderFlow";

interface OrderDrawerProps {
  order: AdminOrder;
  updating: boolean;
  onStatusChange: (order: AdminOrder, nextStatus: OrderStatus) => void;
  onClose: () => void;
}

const heading = "mb-2 text-xs font-bold uppercase tracking-wider text-slate-400";

export default function OrderDrawer({ order, updating, onStatusChange, onClose }: OrderDrawerProps) {
  const [discount, setDiscount] = useState("");
  const action = useOrderAction(() => setDiscount(""));
  const busy = updating || action.isPending;
  const open = isOpen(order.status);
  const next = NEXT_STEP[order.status];
  const unpaid = order.paymentStatus === "UNPAID";
  const paid = order.paymentStatus === "PAID";
  const amount = Number(discount);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/40"
    >
      <motion.aside
        role="dialog"
        aria-modal="true"
        aria-label={`Order ${order.shortId}`}
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", stiffness: 320, damping: 34 }}
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
      >
        <header className="flex items-center justify-between border-b border-slate-200 p-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Order #{order.shortId}</h2>
            <p className="text-xs text-slate-500">{orderTime(order.createdAt)}</p>
          </div>
          <span className={`ml-auto rounded-full px-3 py-1 text-xs font-bold ${STATUS_STYLE[order.status]}`}>
            {STATUS_LABEL[order.status]}
          </span>
          <button type="button" autoFocus onClick={onClose} aria-label="Close" className="ml-2 rounded-lg p-2 hover:bg-slate-100">
            <X size={18} />
          </button>
        </header>

        <div className="flex-1 space-y-6 overflow-y-auto p-4 text-sm text-slate-700">
          <section>
            <h3 className={heading}>Customer</h3>
            <p className="text-base font-semibold text-slate-900">{customerName(order)}</p>
            {order.user?.email && (
              <a href={`mailto:${order.user.email}`} className="mt-1 flex items-center gap-2 hover:underline">
                <Mail size={14} /> {order.user.email}
              </a>
            )}
            <a href={`tel:${order.phone}`} className="mt-1 flex items-center gap-2 hover:underline">
              <Phone size={14} /> {order.phone}
            </a>
            <p className="mt-1 flex items-start gap-2">
              <MapPin size={14} className="mt-0.5 shrink-0" /> {order.address}
            </p>
          </section>

          <section>
            <h3 className={heading}>Items</h3>
            <ul className="divide-y divide-slate-100">
              {order.items.map((item) => (
                <li key={item.id} className="flex justify-between gap-3 py-2">
                  <span>
                    <b>{item.quantity}×</b> {item.itemName}
                    {item.variantName && ` (${item.variantName})`}
                    {item.notes && <span className="block text-xs text-amber-700">Note: {item.notes}</span>}
                  </span>
                  <span className="whitespace-nowrap">{money(Number(item.price) * item.quantity)}</span>
                </li>
              ))}
            </ul>
            {order.orderNote && <p className="mt-2 rounded-lg bg-amber-50 p-2 text-amber-800">{order.orderNote}</p>}
          </section>

          <section>
            <h3 className={heading}>Payment</h3>
            <div className="space-y-1">
              <p className="flex justify-between"><span>Subtotal</span><span>{money(order.subTotal)}</span></p>
              {Number(order.discount) > 0 && (
                <p className="flex justify-between text-emerald-700"><span>Discount</span><span>- {money(order.discount)}</span></p>
              )}
              <p className="flex justify-between text-lg font-bold text-slate-900"><span>Total</span><span>{money(order.grandTotal)}</span></p>
              <p className="text-xs text-slate-500">{order.paymentMethod} · {order.paymentStatus}</p>
            </div>

            {open && unpaid && (
              <div className="mt-3 flex gap-2">
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={discount}
                  onChange={(e) => setDiscount(e.target.value)}
                  aria-label="Discount in NPR"
                  placeholder="Discount (NPR)"
                  className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2"
                />
                <button
                  type="button"
                  disabled={busy || discount === "" || amount < 0 || amount > Number(order.subTotal)}
                  onClick={() => action.mutate(() => api.orders.applyDiscount(order.id, { discount: amount }))}
                  className="rounded-xl border border-slate-200 px-4 font-semibold hover:bg-slate-50 disabled:opacity-50"
                >
                  Apply
                </button>
              </div>
            )}
            {amount > Number(order.subTotal) && (
              <p role="alert" className="mt-1 text-xs text-rose-600">Discount can’t be more than the subtotal.</p>
            )}
          </section>

          {order.processedBy?.name && <p className="text-xs text-slate-400">Last handled by {order.processedBy.name}</p>}
        </div>

        <footer className="flex flex-wrap gap-2 border-t border-slate-200 p-4">
          {next && (
            <button
              type="button"
              disabled={busy}
              onClick={() => onStatusChange(order, next.status)}
              className="w-full rounded-xl bg-amber-900 py-3 font-bold text-white disabled:opacity-60"
            >
              {next.action}
            </button>
          )}
          {unpaid && order.status !== "CANCELLED" && (
            <ConfirmButton disabled={busy} confirmText="Tap to confirm" onConfirm={() => action.mutate(() => api.orders.pay(order.id))}>
              Mark paid
            </ConfirmButton>
          )}
          {paid && (
            <ConfirmButton
              disabled={busy}
              className="text-rose-600"
              confirmText="Tap to refund and cancel"
              onConfirm={() => action.mutate(() => api.orders.refund(order.id))}
            >
              Refund
            </ConfirmButton>
          )}
          {open && !paid && (
            <ConfirmButton
              disabled={busy}
              className="ml-auto text-rose-600"
              confirmText="Tap to cancel order"
              onConfirm={() => onStatusChange(order, "CANCELLED")}
            >
              Cancel order
            </ConfirmButton>
          )}
        </footer>
      </motion.aside>
    </motion.div>
  );
}
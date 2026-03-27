import { MapPin, Phone, ReceiptText } from "lucide-react";
import type { Order } from "../../../types/api";
import StatusBadge from "../../common/StatusBadge";

interface OrderCardProps {
  order: Order;
}

const formatMoney = (value: string | number) =>
  `NPR ${Number(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatDate = (value: string) =>
  new Date(value).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

export default function OrderCard({ order }: OrderCardProps) {
  const hasContactInfo = Boolean(order.phone || order.address);
  const hasDiscount = Number(order.discount) > 0;

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold text-slate-900">
              Order #{order.shortId}
            </p>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-slate-600">
              {order.source}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Created {formatDate(order.createdAt)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
          <StatusBadge label={order.status} />
          <StatusBadge label={order.paymentStatus} />
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <ReceiptText size={14} />
            Order Items
          </div>
          <div className="mt-3 space-y-2">
            {order.items.map((item) => {
              const itemName = item.name ?? item.menuItem?.name ?? "Item";
              const lineTotal = Number(item.price) * item.quantity;

              return (
                <div
                  key={item.id}
                  className="rounded-xl bg-slate-50 px-3 py-2 text-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-slate-800">{itemName}</p>
                      <p className="text-xs text-slate-500">
                        Qty {item.quantity} x {formatMoney(item.price)}
                      </p>
                    </div>
                    <p className="font-semibold text-slate-700">
                      {formatMoney(lineTotal)}
                    </p>
                  </div>
                  {item.notes && (
                    <p className="mt-1 text-xs text-slate-500">
                      Note: {item.notes}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {order.orderNote && (
            <div className="mt-3 rounded-xl border border-amber-100 bg-amber-50 px-3 py-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">
                Order Note
              </p>
              <p className="mt-1 text-sm text-amber-900">{order.orderNote}</p>
            </div>
          )}
        </div>

        <div className="space-y-3">
          <div className="rounded-xl border border-slate-200 px-3 py-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Payment
            </p>
            <p className="mt-2 text-sm font-medium text-slate-800">
              {order.paymentMethod}
            </p>
            <div className="mt-3 space-y-2 text-sm text-slate-600">
              <div className="flex items-center justify-between gap-3">
                <span>Subtotal</span>
                <span className="font-medium text-slate-800">
                  {formatMoney(order.subTotal)}
                </span>
              </div>
              {hasDiscount && (
                <div className="flex items-center justify-between gap-3">
                  <span>Discount</span>
                  <span className="font-medium text-emerald-700">
                    -{formatMoney(order.discount)}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-2">
                <span className="font-semibold text-slate-800">Grand Total</span>
                <span className="text-base font-semibold text-slate-900">
                  {formatMoney(order.grandTotal)}
                </span>
              </div>
            </div>
          </div>

          {hasContactInfo && (
            <div className="rounded-xl border border-slate-200 px-3 py-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Customer Details
              </p>
              <div className="mt-3 space-y-2 text-sm text-slate-600">
                {order.phone && (
                  <p className="flex items-start gap-2">
                    <Phone size={14} className="mt-0.5 shrink-0" />
                    <span>{order.phone}</span>
                  </p>
                )}
                {order.address && (
                  <p className="flex items-start gap-2">
                    <MapPin size={14} className="mt-0.5 shrink-0" />
                    <span>{order.address}</span>
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

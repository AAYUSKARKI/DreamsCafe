import { motion } from "motion/react";
import type { OrderStatus, PaymentStatus } from "../../../types/api";
import { STATUS_LABEL } from "./OrderFlow";

type DateFilter = "Today" | "Yesterday" | "1 Week";

interface DeliveryFiltersPanelProps {
  dateFilters: DateFilter[];
  dateFilter: DateFilter;
  onDateChange: (value: DateFilter) => void;
  statusFilters: Array<OrderStatus | "ALL">;
  status: OrderStatus | "ALL";
  counts: Partial<Record<OrderStatus, number>>;
  onStatusChange: (value: OrderStatus | "ALL") => void;
  paymentFilters: Array<PaymentStatus | "ALL">;
  paymentStatus: PaymentStatus | "ALL";
  onPaymentChange: (value: PaymentStatus | "ALL") => void;
}

const select = "rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700";

export default function DeliveryFiltersPanel({
  dateFilters,
  dateFilter,
  onDateChange,
  statusFilters,
  status,
  counts,
  onStatusChange,
  paymentFilters,
  paymentStatus,
  onPaymentChange,
}: DeliveryFiltersPanelProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex max-w-full gap-1 overflow-x-auto rounded-2xl bg-slate-100 p-1">
        {statusFilters.map((item) => {
          const count = item === "ALL" ? 0 : (counts[item] ?? 0);
          return (
            <button
              type="button"
              key={item}
              aria-pressed={status === item}
              onClick={() => onStatusChange(item)}
              className={`relative whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold ${
                status === item ? "text-slate-900" : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {status === item && (
                <motion.span layoutId="delivery-tab" className="absolute inset-0 rounded-xl bg-white shadow-sm" />
              )}
              <span className="relative flex items-center gap-2">
                {item === "ALL" ? "All" : STATUS_LABEL[item]}
                {count > 0 && (
                  <span className={`rounded-full px-2 text-xs ${item === "PENDING" ? "bg-rose-600 text-white" : "bg-slate-200 text-slate-700"}`}>
                    {count}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex gap-2">
        <select aria-label="Date" value={dateFilter} onChange={(e) => onDateChange(e.target.value as DateFilter)} className={select}>
          {dateFilters.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>
        <select aria-label="Payment" value={paymentStatus} onChange={(e) => onPaymentChange(e.target.value as PaymentStatus | "ALL")} className={select}>
          {paymentFilters.map((item) => (
            <option key={item} value={item}>
              {item === "ALL" ? "All payments" : item.charAt(0) + item.slice(1).toLowerCase()}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
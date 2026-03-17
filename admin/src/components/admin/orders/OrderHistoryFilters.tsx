import { Search } from "lucide-react";
import type { OrderStatus, PaymentStatus } from "../../../types/api";

type DateFilter = "Today" | "Yesterday" | "1 Week";

interface OrderHistoryFiltersProps {
  dateFilters: DateFilter[];
  dateFilter: DateFilter;
  onDateChange: (value: DateFilter) => void;
  search: string;
  onSearchChange: (value: string) => void;
  statusFilters: Array<OrderStatus | "ALL">;
  status: OrderStatus | "ALL";
  onStatusChange: (value: OrderStatus | "ALL") => void;
  paymentFilters: Array<PaymentStatus | "ALL">;
  paymentStatus: PaymentStatus | "ALL";
  onPaymentChange: (value: PaymentStatus | "ALL") => void;
  paymentLabel: (value: PaymentStatus) => string;
}

export default function OrderHistoryFilters({
  dateFilters,
  dateFilter,
  onDateChange,
  search,
  onSearchChange,
  statusFilters,
  status,
  onStatusChange,
  paymentFilters,
  paymentStatus,
  onPaymentChange,
  paymentLabel,
}: OrderHistoryFiltersProps) {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Order History</h2>
          <p className="text-sm text-slate-500">
            Review completed and cancelled orders.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-2 py-1">
            {dateFilters.map((item) => (
              <button
                key={item}
                onClick={() => onDateChange(item)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-full transition ${
                  dateFilter === item
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
          <div className="relative">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search order..."
              className="pl-8 pr-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <p className="text-xs font-semibold text-slate-400 w-full">Status</p>
          {statusFilters.map((item) => (
            <button
              key={item}
              onClick={() => onStatusChange(item)}
              className={`px-3 py-1 text-xs rounded-full border transition ${
                status === item
                  ? "bg-amber-900 text-white border-amber-900"
                  : "bg-white text-slate-600 border-slate-200"
              }`}
            >
              {item === "ALL" ? "All Status" : item.replace(/_/g, " ")}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <p className="text-xs font-semibold text-slate-400 w-full">Payment</p>
          {paymentFilters.map((item) => (
            <button
              key={item}
              onClick={() => onPaymentChange(item)}
              className={`px-3 py-1 text-xs rounded-full border transition ${
                paymentStatus === item
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-white text-slate-600 border-slate-200"
              }`}
            >
              {item === "ALL"
                ? "All Payments"
                : paymentLabel(item as PaymentStatus).replace(/_/g, " ")}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

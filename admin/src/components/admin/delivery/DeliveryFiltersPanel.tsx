import type { OrderStatus, PaymentStatus } from "../../../types/api";
// import QueryActivityBadge from "../../common/QueryActivityBadge";

type DateFilter = "Today" | "Yesterday" | "1 Week";

interface DeliveryFiltersPanelProps {
  dateFilters: DateFilter[];
  dateFilter: DateFilter;
  onDateChange: (value: DateFilter) => void;
  statusFilters: Array<OrderStatus | "ALL">;
  status: OrderStatus | "ALL";
  onStatusChange: (value: OrderStatus | "ALL") => void;
  paymentFilters: Array<PaymentStatus | "ALL">;
  paymentStatus: PaymentStatus | "ALL";
  onPaymentChange: (value: PaymentStatus | "ALL") => void;
  isRefreshing?: boolean;
}

export default function DeliveryFiltersPanel({
  dateFilters,
  dateFilter,
  onDateChange,
  statusFilters,
  status,
  onStatusChange,
  paymentFilters,
  paymentStatus,
  onPaymentChange,
  isRefreshing = false,
}: DeliveryFiltersPanelProps) {
  return (
    <div
      className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-4"
      aria-busy={isRefreshing}
    >
      {/* {isRefreshing ? <QueryActivityBadge /> : null} */}

      <div className="flex flex-wrap gap-2">
        <p className="text-xs font-semibold text-slate-400 w-full">Date</p>
        {dateFilters.map((item) => (
          <button
            key={item}
            onClick={() => onDateChange(item)}
            className={`px-3 py-1 text-xs rounded-full border transition ${
              dateFilter === item
                ? "bg-slate-900 text-white border-slate-900"
                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        <p className="text-xs font-semibold text-slate-400 w-full">Status</p>
        {statusFilters.map((item) => (
          <button
            key={item}
            onClick={() => onStatusChange(item)}
            className={`px-3 py-1 text-xs rounded-full border transition ${
              status === item
                ? "bg-amber-900 text-white border-amber-900"
                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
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
                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
            }`}
          >
            {item === "ALL" ? "All Payments" : item}
          </button>
        ))}
      </div>
    </div>
  );
}

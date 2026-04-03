import type { OrderStatus, PaymentStatus } from "../../../types/api";
import PageHeader from "../../common/PageHeader";
// import QueryActivityBadge from "../../common/QueryActivityBadge";
import SearchField from "../../common/SearchField";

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
  isRefreshing?: boolean;
  isSearchPending?: boolean;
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
  isRefreshing = false,
  isSearchPending = false,
}: OrderHistoryFiltersProps) {
  return (
    <>
      <PageHeader
        title="Order History"
        description="Audit orders by status, payment, and date range."
        actions={
          <>
            <div className="flex w-full items-center gap-2 overflow-x-auto rounded-full border border-slate-200 bg-white px-2 py-1 sm:w-auto sm:overflow-visible">
              {dateFilters.map((item) => (
                <button
                  key={item}
                  onClick={() => onDateChange(item)}
                  className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                    dateFilter === item
                      ? "bg-slate-900 text-white"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
            <SearchField
              value={search}
              onChange={onSearchChange}
              placeholder="Search order..."
              isPending={isSearchPending}
            />
            {/* {isRefreshing ? <QueryActivityBadge /> : null} */}
          </>
        }
      />

      <div className="space-y-3" aria-busy={isRefreshing}>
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

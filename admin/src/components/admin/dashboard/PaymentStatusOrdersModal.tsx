import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { usePaginatedOrders } from "../../../hooks/usePaginatedOrders";
import type { PaymentStatus } from "../../../types/api";
import PaginationBar from "../../common/PaginationBar";
import StatePanel from "../../common/StatePanel";
import OrderCard from "../orders/OrderCard";

interface PaymentStatusOrdersModalProps {
  isOpen: boolean;
  status: PaymentStatus | null;
  count: number;
  onClose: () => void;
}

const pageSize = 6;

const formatStatusLabel = (status: PaymentStatus) =>
  status
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

export default function PaymentStatusOrdersModal({
  isOpen,
  status,
  count,
  onClose,
}: PaymentStatusOrdersModalProps) {
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    setPage(1);
  }, [status, isOpen]);

  const { orders, isLoading, error } = usePaginatedOrders({
    paymentStatus: status ?? undefined,
    page,
    limit: pageSize,
    enabled: isOpen && Boolean(status),
  });

  if (!isOpen || !status) {
    return null;
  }

  const startIndex =
    orders.meta.total === 0 ? 0 : (page - 1) * orders.meta.limit + 1;
  const endIndex = Math.min(page * orders.meta.limit, orders.meta.total);
  const totalCount = orders.meta.total || count;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex max-h-[calc(100vh-2rem)] w-full max-w-6xl flex-col overflow-hidden rounded-3xl bg-slate-50 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-white px-4 py-5 sm:px-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
              Payment Status Orders
            </p>
            <h2 className="mt-1 text-xl font-semibold text-slate-900">
              {formatStatusLabel(status)} Orders
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {totalCount} order{totalCount === 1 ? "" : "s"} currently marked{" "}
              {formatStatusLabel(status).toLowerCase()}.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close payment status orders"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">
          {isLoading ? (
            <StatePanel title="Loading orders..." tone="loading" />
          ) : error ? (
            <StatePanel title={error} tone="error" />
          ) : orders.data.length === 0 ? (
            <StatePanel
              title={`No ${formatStatusLabel(status).toLowerCase()} orders found.`}
            />
          ) : (
            <div className="space-y-4">
              {orders.data.map((order) => (
                <OrderCard key={order.id} order={order} />
              ))}
            </div>
          )}
        </div>

        {!isLoading && !error && orders.meta.total > 0 && (
          <div className="border-t border-slate-200 bg-white px-2">
            <PaginationBar
              currentPage={page}
              totalPages={orders.meta.totalPages}
              startIndex={startIndex}
              endIndex={endIndex}
              totalItems={orders.meta.total}
              onPageChange={setPage}
            />
          </div>
        )}
      </div>
    </div>
  );
}

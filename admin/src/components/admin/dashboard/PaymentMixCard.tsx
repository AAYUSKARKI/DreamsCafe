import type { PaymentMethod, PaymentStatus } from "../../../types/api";

interface PaymentMixCardProps {
  byPaymentMethod: Record<PaymentMethod, number>;
  byPaymentStatus: Record<PaymentStatus, number>;
  selectedPaymentStatus: PaymentStatus | null;
  onPaymentStatusClick: (status: PaymentStatus) => void;
}

const formatStatusLabel = (status: PaymentStatus) =>
  status
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

export default function PaymentMixCard({
  byPaymentMethod,
  byPaymentStatus,
  selectedPaymentStatus,
  onPaymentStatusClick,
}: PaymentMixCardProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
      <p className="text-sm font-semibold text-slate-900 mb-4">Payment Mix</p>
      <div className="space-y-3">
        {(Object.keys(byPaymentMethod) as PaymentMethod[]).map((method) => (
          <div key={method} className="flex items-center justify-between">
            <span className="text-sm text-slate-600">{method}</span>
            <span className="text-sm font-semibold text-slate-900">
              {byPaymentMethod[method]}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-6 border-t border-slate-200 pt-4">
        <p className="text-sm font-semibold text-slate-900 mb-3">
          Payment Status
        </p>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(byPaymentStatus) as PaymentStatus[]).map((status) => (
            <button
              type="button"
              key={status}
              onClick={() => onPaymentStatusClick(status)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                selectedPaymentStatus === status
                  ? "bg-amber-600 text-white shadow-sm"
                  : "bg-amber-50 text-amber-800 hover:bg-amber-100"
              }`}
            >
              {formatStatusLabel(status)}: {byPaymentStatus[status]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

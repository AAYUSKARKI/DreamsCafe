import type { OrderStats } from "../../../types/api";
import {
  formatCount,
  formatMoney,
  formatPercent,
  getShare,
  humanizeLabel,
  paymentMethodStyles,
  paymentStatusStyles,
} from "./reportsUtils";

interface PaymentDistributionCardProps {
  byPaymentMethod: OrderStats["byPaymentMethod"];
  byPaymentStatus: OrderStats["byPaymentStatus"];
  totalOrders: number;
  averageOrderValue: string;
}

export default function PaymentDistributionCard({
  byPaymentMethod,
  byPaymentStatus,
  totalOrders,
  averageOrderValue,
}: PaymentDistributionCardProps) {
  const methodTotal = Object.values(byPaymentMethod).reduce(
    (sum, value) => sum + value,
    0
  );
  const paidCount = byPaymentStatus.PAID ?? 0;
  const unpaidCount = byPaymentStatus.UNPAID ?? 0;
  const collectionRate = getShare(paidCount, Math.max(totalOrders, 1));
  const unpaidExposure = unpaidCount * Number(averageOrderValue);

  return (
    <section className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-slate-900">
            Payment and collection quality
          </p>
          <p className="mt-2 text-sm text-slate-500">
            Method mix, payment completion, and cash still waiting to be
            collected.
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
          {formatPercent(collectionRate)} paid
        </span>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-4">
          <p className="text-xs uppercase tracking-[0.14em] text-emerald-700">
            Collection Rate
          </p>
          <p className="mt-2 text-2xl font-semibold text-emerald-900">
            {formatPercent(collectionRate)}
          </p>
          <p className="mt-1 text-xs text-emerald-800">
            {formatCount(paidCount)} of {formatCount(totalOrders)} orders are settled.
          </p>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-4">
          <p className="text-xs uppercase tracking-[0.14em] text-amber-700">
            Estimated Unpaid Exposure
          </p>
          <p className="mt-2 text-2xl font-semibold text-amber-900">
            {formatMoney(unpaidExposure)}
          </p>
          <p className="mt-1 text-xs text-amber-800">
            Based on current average order value.
          </p>
        </div>
      </div>

      <div className="mt-6 space-y-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
            Payment Method Mix
          </p>
          <div className="mt-3 space-y-3">
            {Object.entries(byPaymentMethod).map(([method, count]) => {
              const typedMethod = method as keyof typeof byPaymentMethod;
              const share = getShare(count, Math.max(methodTotal, 1));
              const styles = paymentMethodStyles[typedMethod];

              return (
                <div key={method}>
                  <div className="mb-1 flex items-center justify-between gap-3 text-sm">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${styles.chipClass}`}
                      >
                        {humanizeLabel(method)}
                      </span>
                      <span className="text-slate-500">
                        {formatPercent(share)}
                      </span>
                    </div>
                    <span className="font-semibold text-slate-900">
                      {formatCount(count)}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${styles.barClass}`}
                      style={{ width: `${share}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="border-t border-slate-200 pt-4">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
            Payment Status
          </p>
          <div className="mt-3 space-y-3">
            {Object.entries(byPaymentStatus).map(([status, count]) => {
              const typedStatus = status as keyof typeof byPaymentStatus;
              const share = getShare(count, Math.max(totalOrders, 1));
              const styles = paymentStatusStyles[typedStatus];

              return (
                <div key={status}>
                  <div className="mb-1 flex items-center justify-between gap-3 text-sm">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${styles.chipClass}`}
                      >
                        {humanizeLabel(status)}
                      </span>
                      <span className="text-slate-500">
                        {formatPercent(share)}
                      </span>
                    </div>
                    <span className="font-semibold text-slate-900">
                      {formatCount(count)}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${styles.barClass}`}
                      style={{ width: `${share}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

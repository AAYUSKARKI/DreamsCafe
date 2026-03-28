import type { OrderStats } from "../../../types/api";
import {
  formatCount,
  formatPercent,
  getShare,
  humanizeLabel,
  orderStatusStyles,
} from "./reportsUtils";

interface OperationsHealthCardProps {
  byStatus: OrderStats["byStatus"];
  totalOrders: number;
  cancellationRate: number;
}

export default function OperationsHealthCard({
  byStatus,
  totalOrders,
  cancellationRate,
}: OperationsHealthCardProps) {
  const completedOrders = byStatus.COMPLETED ?? 0;
  const cancelledOrders = byStatus.CANCELLED ?? 0;
  const openOrders = Math.max(totalOrders - completedOrders - cancelledOrders, 0);
  const completionRate = getShare(completedOrders, Math.max(totalOrders, 1));

  return (
    <section className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
      <div>
        <p className="text-sm font-semibold text-slate-900">
          Operations health
        </p>
        <p className="mt-2 text-sm text-slate-500">
          Throughput, backlog pressure, and where orders are sitting in the
          pipeline.
        </p>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl bg-emerald-50 px-4 py-4">
          <p className="text-xs uppercase tracking-[0.14em] text-emerald-700">
            Completed
          </p>
          <p className="mt-2 text-2xl font-semibold text-emerald-900">
            {formatCount(completedOrders)}
          </p>
          <p className="mt-1 text-xs text-emerald-800">
            {formatPercent(completionRate)} completion rate
          </p>
        </div>

        <div className="rounded-2xl bg-amber-50 px-4 py-4">
          <p className="text-xs uppercase tracking-[0.14em] text-amber-700">
            Open Pipeline
          </p>
          <p className="mt-2 text-2xl font-semibold text-amber-900">
            {formatCount(openOrders)}
          </p>
          <p className="mt-1 text-xs text-amber-800">
            Orders still requiring movement
          </p>
        </div>

        <div className="rounded-2xl bg-rose-50 px-4 py-4">
          <p className="text-xs uppercase tracking-[0.14em] text-rose-700">
            Cancellations
          </p>
          <p className="mt-2 text-2xl font-semibold text-rose-900">
            {formatPercent(cancellationRate)}
          </p>
          <p className="mt-1 text-xs text-rose-800">
            {formatCount(cancelledOrders)} cancelled orders
          </p>
        </div>
      </div>

      <div className="mt-6 space-y-3">
        {Object.entries(byStatus).map(([status, count]) => {
          const typedStatus = status as keyof typeof byStatus;
          const share = getShare(count, Math.max(totalOrders, 1));
          const styles = orderStatusStyles[typedStatus];

          return (
            <div key={status}>
              <div className="mb-1 flex items-center justify-between gap-3 text-sm">
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${styles.chipClass}`}
                  >
                    {humanizeLabel(status)}
                  </span>
                  <span className="text-slate-500">{formatPercent(share)}</span>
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
    </section>
  );
}

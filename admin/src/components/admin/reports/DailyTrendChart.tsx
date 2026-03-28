import { BarChart3 } from "lucide-react";
import {
  formatCount,
  formatMoney,
  formatShortDate,
  formatPercent,
} from "./reportsUtils";

interface TrendPoint {
  date: string;
  revenue: number;
  orders: number;
}

interface DailyTrendChartProps {
  trend: TrendPoint[];
  periodLabel: string;
  isBucketed: boolean;
}

export default function DailyTrendChart({
  trend,
  periodLabel,
  isBucketed,
}: DailyTrendChartProps) {
  const maxRevenue = Math.max(...trend.map((point) => point.revenue), 1);
  const maxOrders = Math.max(...trend.map((point) => point.orders), 1);

  return (
    <section className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <BarChart3 size={16} />
            Revenue and order rhythm
          </div>
          <p className="mt-2 text-sm text-slate-500">
            {periodLabel} sales movement with order count markers.
            {isBucketed ? " Long periods are grouped for cleaner reading." : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="rounded-full bg-amber-100 px-3 py-1 font-semibold text-amber-800">
            Revenue bars
          </span>
          <span className="rounded-full bg-slate-100 px-3 py-1 font-semibold text-slate-700">
            Order markers
          </span>
        </div>
      </div>

      <div className="mt-6 overflow-x-auto pb-2">
        <div className="relative flex min-w-max items-end gap-3 rounded-[24px] bg-slate-50 px-4 pb-5 pt-8">
          <div className="pointer-events-none absolute inset-x-4 top-8 bottom-12 grid grid-rows-4">
            {[0, 1, 2, 3].map((line) => (
              <div
                key={line}
                className="border-t border-dashed border-slate-200"
              />
            ))}
          </div>

          {trend.map((point) => {
            const revenueHeight = Math.max((point.revenue / maxRevenue) * 190, 8);
            const ordersOffset = (point.orders / maxOrders) * 190;

            return (
              <div
                key={point.date}
                className="relative z-10 flex w-14 shrink-0 flex-col items-center"
              >
                <div className="mb-2 rounded-full bg-slate-900 px-2 py-1 text-[11px] font-semibold text-white shadow-sm">
                  {formatCount(point.orders)}
                </div>
                <div className="relative flex h-[210px] w-full items-end justify-center">
                  <div
                    className="w-9 rounded-t-[18px] bg-gradient-to-t from-amber-700 via-amber-500 to-amber-300 shadow-[0_12px_24px_-16px_rgba(180,83,9,0.85)]"
                    style={{ height: `${revenueHeight}px` }}
                    title={`${formatMoney(point.revenue)} revenue`}
                  />
                  <div
                    className="absolute left-1/2 h-3 w-3 -translate-x-1/2 rounded-full border-2 border-white bg-slate-900 shadow"
                    style={{ bottom: `${Math.max(ordersOffset, 10)}px` }}
                    title={`${formatCount(point.orders)} orders`}
                  />
                </div>
                <p className="mt-3 text-center text-[11px] font-semibold text-slate-600">
                  {formatShortDate(point.date)}
                </p>
                <p className="mt-1 text-center text-[11px] text-slate-500">
                  {formatMoney(point.revenue)}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
          <p className="text-xs uppercase tracking-[0.14em] text-slate-400">
            Best Sales Day
          </p>
          {(() => {
            const bestDay = trend.reduce((best, point) =>
              point.revenue > best.revenue ? point : best
            );
            return (
              <>
                <p className="mt-2 text-sm font-semibold text-slate-900">
                  {formatShortDate(bestDay.date)}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {formatMoney(bestDay.revenue)}
                </p>
              </>
            );
          })()}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
          <p className="text-xs uppercase tracking-[0.14em] text-slate-400">
            Busiest Day
          </p>
          {(() => {
            const busiestDay = trend.reduce((best, point) =>
              point.orders > best.orders ? point : best
            );
            return (
              <>
                <p className="mt-2 text-sm font-semibold text-slate-900">
                  {formatShortDate(busiestDay.date)}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {formatCount(busiestDay.orders)} orders
                </p>
              </>
            );
          })()}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
          <p className="text-xs uppercase tracking-[0.14em] text-slate-400">
            Sales Consistency
          </p>
          {(() => {
            const averageRevenue =
              trend.reduce((sum, point) => sum + point.revenue, 0) /
              Math.max(trend.length, 1);
            const revenueRange = Math.max(...trend.map((point) => point.revenue)) -
              Math.min(...trend.map((point) => point.revenue));
            const consistencyScore =
              averageRevenue > 0 ? Math.max(0, 100 - (revenueRange / averageRevenue) * 10) : 0;

            return (
              <>
                <p className="mt-2 text-sm font-semibold text-slate-900">
                  {formatPercent(consistencyScore)}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Lower volatility means steadier daily sales.
                </p>
              </>
            );
          })()}
        </div>
      </div>
    </section>
  );
}

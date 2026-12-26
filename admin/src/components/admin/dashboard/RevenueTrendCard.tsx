import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";

interface RevenueTrendCardProps {
  trendDays?: number;
  trendChangePercent: number | null;
  trendPoints: string[];
  revenueToday: string;
  revenueThisMonth: string;
  revenueThisWeek: string;
  formatMoney: (value: string) => string;
}

export default function RevenueTrendCard({
  trendDays = 14,
  trendChangePercent,
  trendPoints,
  revenueToday,
  revenueThisMonth,
  revenueThisWeek,
  formatMoney,
}: RevenueTrendCardProps) {
  const isPositive = trendChangePercent !== null && trendChangePercent > 0;
  const isNegative = trendChangePercent !== null && trendChangePercent < 0;
  console.log(trendChangePercent)
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-sm font-semibold text-slate-900">Revenue Trend</p>
          <p className="text-xs text-slate-500">Last {trendDays} days performance</p>
        </div>

        {trendChangePercent === null ? (
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <Minus size={14} />
            <span>No prior period data</span>
          </div>
        ) : (
          <div
            className={`flex items-center gap-1.5 text-xs ${isPositive
                ? "text-emerald-600"
                : isNegative
                  ? "text-rose-600"
                  : "text-slate-500"
              }`}
          >
            {isNegative ? <ArrowDownRight size={14} /> : <ArrowUpRight size={14} />}
            <span>
              {isPositive ? "+" : ""}
              {trendChangePercent.toFixed(1)}% vs previous period
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-6">
        <div className="flex-1">
          <svg viewBox="0 0 240 80" className="w-full h-24" preserveAspectRatio="none">
            <polyline
              fill="none"
              stroke="#F59E0B"
              strokeWidth="3"
              points={trendPoints.join(" ")}
            />
          </svg>
        </div>
        <div className="w-40 space-y-3">
          <div>
            <p className="text-xs text-slate-400">Today</p>
            <p className="text-lg font-semibold text-slate-900">
              {formatMoney(revenueToday)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">This Month</p>
            <p className="text-lg font-semibold text-slate-900">
              {formatMoney(revenueThisMonth)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">This Week</p>
            <p className="text-lg font-semibold text-slate-900">
              {formatMoney(revenueThisWeek)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

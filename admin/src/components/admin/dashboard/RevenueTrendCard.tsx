import { ArrowUpRight } from "lucide-react";

interface RevenueTrendCardProps {
  trendPoints: string[];
  revenueToday: string;
  revenueThisMonth: string;
  revenueThisWeek: string;
  formatMoney: (value: string) => string;
}

export default function RevenueTrendCard({
  trendPoints,
  revenueToday,
  revenueThisMonth,
  revenueThisWeek,
  formatMoney,
}: RevenueTrendCardProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-900">Revenue Trend</p>
          <p className="text-xs text-slate-500">Last 14 days performance</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-emerald-600 sm:justify-end">
          <ArrowUpRight size={14} />
          <span>+12.4% vs previous period</span>
        </div>
      </div>

      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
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
        <div className="grid gap-3 sm:w-40 sm:shrink-0">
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

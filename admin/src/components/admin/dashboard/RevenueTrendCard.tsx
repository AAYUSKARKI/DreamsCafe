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
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-sm font-semibold text-slate-900">Revenue Trend</p>
          <p className="text-xs text-slate-500">Last 14 days performance</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-emerald-600">
          <ArrowUpRight size={14} />
          <span>+12.4% vs previous period</span>
        </div>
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

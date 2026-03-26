import { BarChart3 } from "lucide-react";
import type { ReportPeriod, ReportPeriodMap } from "./reportsUtils";
import { formatMoney } from "./reportsUtils";

interface Summary {
  revenue: number;
  orders: number;
  avgOrder: number;
  label: string;
}

interface SourceSummary {
  pos: number;
  delivery: number;
}

interface ReportSummaryCardProps {
  period: ReportPeriod;
  periodMap: ReportPeriodMap;
  summary: Summary | null;
  sourceSummary: SourceSummary;
  onPeriodChange: (key: ReportPeriod) => void;
}

export default function ReportSummaryCard({
  period,
  periodMap,
  summary,
  sourceSummary,
  onPeriodChange,
}: ReportSummaryCardProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <BarChart3 size={16} />
          Summary ({summary?.label ?? "Weekly"})
        </div>
        <div className="flex items-center gap-1 text-xs">
          {(Object.keys(periodMap) as Array<ReportPeriod>).map((key) => (
            <button
              key={key}
              onClick={() => onPeriodChange(key)}
              className={`px-2 py-1 rounded-full border ${
                period === key
                  ? "bg-amber-900 text-white border-amber-900"
                  : "border-slate-200 text-slate-500 hover:bg-slate-100"
              }`}
            >
              {periodMap[key].label}
            </button>
          ))}
        </div>
      </div>
      <div className="space-y-2 text-sm text-slate-600">
        <div className="flex justify-between">
          <span>Revenue</span>
          <span className="font-semibold text-slate-900">
            {summary ? formatMoney(summary.revenue) : "--"}
          </span>
        </div>
        <div className="flex justify-between">
          <span>Orders</span>
          <span className="font-semibold text-slate-900">
            {summary?.orders ?? "--"}
          </span>
        </div>
        <div className="flex justify-between">
          <span>Avg Order</span>
          <span className="font-semibold text-slate-900">
            {summary ? formatMoney(summary.avgOrder) : "--"}
          </span>
        </div>
        <div className="border-t border-slate-200 pt-2 mt-2 space-y-1">
          <div className="flex justify-between text-xs text-slate-500">
            <span>POS Orders</span>
            <span className="font-semibold text-slate-800">
              {sourceSummary.pos}
            </span>
          </div>
          <div className="flex justify-between text-xs text-slate-500">
            <span>Delivery Orders</span>
            <span className="font-semibold text-slate-800">
              {sourceSummary.delivery}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

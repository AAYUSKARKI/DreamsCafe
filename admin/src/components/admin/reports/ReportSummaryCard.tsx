import { ArrowUpRight, CalendarRange } from "lucide-react";
import type { ReportPeriod, ReportPeriodMap } from "./reportsUtils";

interface Highlight {
  label: string;
  value: string;
  hint: string;
}

interface Benchmark {
  label: string;
  value: string;
}

interface ReportSummaryCardProps {
  period: ReportPeriod;
  periodMap: ReportPeriodMap;
  periodLabel: string;
  selectedRevenue: string;
  selectedOrders: string;
  averageOrderValue: string;
  highlights: Highlight[];
  benchmarks: Benchmark[];
  onPeriodChange: (key: ReportPeriod) => void;
}

export default function ReportSummaryCard({
  period,
  periodMap,
  periodLabel,
  selectedRevenue,
  selectedOrders,
  averageOrderValue,
  highlights,
  benchmarks,
  onPeriodChange,
}: ReportSummaryCardProps) {
  return (
    <section className="overflow-hidden rounded-[28px] border border-amber-200 bg-gradient-to-br from-amber-50 via-white to-slate-50 shadow-sm">
      <div className="flex flex-col gap-6 p-6 lg:p-7">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 shadow-sm">
              <CalendarRange size={14} />
              Business Report
            </div>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
              {periodLabel} performance at a glance
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
              Revenue, throughput, and collection quality arranged for fast
              business review.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {(Object.keys(periodMap) as Array<ReportPeriod>).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => onPeriodChange(key)}
                className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                  period === key
                    ? "border-slate-900 bg-slate-900 text-white shadow-sm"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                {periodMap[key].label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 xl:grid-cols-[1.2fr_1fr]">
          <div className="rounded-[24px] bg-amber-900 px-6 py-6 text-white shadow-[0_18px_45px_-28px_rgba(15,23,42,0.8)]">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-300">
              Selected Revenue
            </p>
            <div className="mt-4 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-4xl font-semibold tracking-tight sm:text-5xl">
                  {selectedRevenue}
                </p>
                <p className="mt-2 text-sm text-slate-300">
                  Revenue captured in the selected reporting window.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                  <p className="text-xs uppercase tracking-[0.16em] text-slate-400">
                    Orders
                  </p>
                  <p className="mt-2 text-2xl font-semibold">
                    {selectedOrders}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                  <p className="text-xs uppercase tracking-[0.16em] text-slate-400">
                    Avg Order
                  </p>
                  <p className="mt-2 text-2xl font-semibold">
                    {averageOrderValue}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {highlights.map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-white/70 bg-white/90 px-4 py-4 shadow-sm"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                  {item.label}
                </p>
                <p className="mt-2 text-2xl font-semibold text-slate-950">
                  {item.value}
                </p>
                <p className="mt-1 text-xs text-slate-500">{item.hint}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-4">
          {benchmarks.map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
                  {item.label}
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {item.value}
                </p>
              </div>
              <span className="rounded-full bg-amber-100 p-2 text-amber-800">
                <ArrowUpRight size={14} />
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

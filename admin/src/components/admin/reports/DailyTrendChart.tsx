import { formatMoney } from "./reportsUtils";

interface TrendPoint {
  date: string;
  revenue: string;
  orders: number;
}

interface DailyTrendChartProps {
  weekTrend: TrendPoint[];
  maxRevenue: number;
  maxOrders: number;
}

export default function DailyTrendChart({
  weekTrend,
  maxRevenue,
  maxOrders,
}: DailyTrendChartProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-sm font-semibold text-slate-900">
            Daily Orders and Sales (7 days)
          </p>
          <p className="text-xs text-slate-500">
            Bars show daily orders and total sales amount.
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            Sales
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-slate-400" />
            Orders
          </span>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-3 items-end h-48">
        {weekTrend.map((point) => {
          const revenueHeight = (Number(point.revenue) / maxRevenue) * 140;
          const ordersHeight = (point.orders / maxOrders) * 140;
          return (
            <div key={point.date} className="flex flex-col items-center gap-2">
              <div className="text-[10px] text-slate-500 text-center leading-tight">
                <div className="font-semibold text-slate-700">
                  {point.orders}
                </div>
                <div>{formatMoney(point.revenue)}</div>
              </div>
              <div className="w-full flex items-end justify-center gap-1 h-36">
                <div
                  className="w-3 rounded-full bg-amber-500/80"
                  style={{ height: `${revenueHeight}px` }}
                  title={`Sales: ${formatMoney(point.revenue)}`}
                />
                <div
                  className="w-3 rounded-full bg-slate-300"
                  style={{ height: `${ordersHeight}px` }}
                  title={`Orders: ${point.orders}`}
                />
              </div>
              <span className="text-[11px] text-slate-500">
                {new Date(point.date).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  timeZone: "Asia/Kathmandu",
                })}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

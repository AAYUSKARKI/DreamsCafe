import type { TopItem } from "../../../types/api";
import {
  formatCount,
  formatMoney,
  formatPercent,
  getShare,
} from "./reportsUtils";

interface TopProductsCardProps {
  items: TopItem[];
  totalRevenue: number;
}

export default function TopProductsCard({
  items,
  totalRevenue,
}: TopProductsCardProps) {
  const topItems = items.slice(0, 6);

  return (
    <section className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-slate-900">
            Product leaderboard
          </p>
          <p className="mt-2 text-sm text-slate-500">
            Best-selling items by revenue contribution and order volume.
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
          Top {topItems.length}
        </span>
      </div>

      <div className="mt-5 space-y-4">
        {topItems.map((item, index) => {
          const contribution = getShare(
            Number(item.totalRevenue),
            Math.max(totalRevenue, 1)
          );

          return (
            <div key={item.menuItemId} className="rounded-2xl bg-slate-50 px-4 py-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white">
                    {index + 1}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {item.name}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {formatCount(item.totalQuantity)} sold
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-slate-900">
                    {formatMoney(item.totalRevenue)}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {formatPercent(contribution)} of sales
                  </p>
                </div>
              </div>

              <div className="mt-3 h-2 overflow-hidden rounded-full bg-white">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-500 via-amber-400 to-amber-300"
                  style={{ width: `${contribution}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

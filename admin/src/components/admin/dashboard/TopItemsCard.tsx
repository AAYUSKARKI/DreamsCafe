import { Coffee } from "lucide-react";
import type { TopItem } from "../../../types/api";

interface TopItemsCardProps {
  items: TopItem[];
  formatMoney: (value: string) => string;
}

export default function TopItemsCard({ items, formatMoney }: TopItemsCardProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm font-semibold text-slate-900">Top Items</p>
        <Coffee size={16} className="text-amber-700" />
      </div>
      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.menuItemId}
            className="flex items-center justify-between text-sm"
          >
            <div>
              <p className="font-medium text-slate-800">{item.name}</p>
              <p className="text-xs text-slate-500">
                {item.totalQuantity} orders
              </p>
            </div>
            <span className="text-sm font-semibold text-slate-900">
              {formatMoney(item.totalRevenue)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

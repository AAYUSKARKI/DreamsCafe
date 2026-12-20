import type { TopItem } from "../../../types/api";
import { formatMoney } from "./reportsUtils";

interface TopProductsCardProps {
  items: TopItem[];
}

export default function TopProductsCard({ items }: TopProductsCardProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
      <div className="text-sm font-semibold text-slate-900 mb-3">
        Top Products
      </div>
      <div className="space-y-3">
        {items.slice(0, 4).map((item) => (
          <div key={item.menuItemId} className="text-sm">
            <p className="font-medium text-slate-900">{item.name}</p>
            <p className="text-xs text-slate-500">
              {item.totalQuantity} orders | {formatMoney(item.totalRevenue)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

import type { OrderStatus } from "../../../types/api";

interface OrdersByStatusCardProps {
  byStatus: Record<OrderStatus, number>;
  totalOrders: number;
}

export default function OrdersByStatusCard({
  byStatus,
  totalOrders,
}: OrdersByStatusCardProps) {
  const totalSafe = totalOrders || 1;
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
      <p className="text-sm font-semibold text-slate-900 mb-4">
        Orders by Status
      </p>
      <div className="space-y-3">
        {Object.entries(byStatus).map(([status, value]) => (
          <div key={status} className="flex items-center gap-3">
            <span className="w-24 text-xs text-slate-500">{status}</span>
            <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-amber-500"
                style={{ width: `${(value / totalSafe) * 100}%` }}
              />
            </div>
            <span className="text-xs font-semibold text-slate-700">
              {value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

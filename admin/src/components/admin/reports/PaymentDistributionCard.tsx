import { PieChart } from "lucide-react";
import type { OrderStats } from "../../../types/api";

interface PaymentDistributionCardProps {
  byPaymentMethod: OrderStats["byPaymentMethod"];
}

export default function PaymentDistributionCard({
  byPaymentMethod,
}: PaymentDistributionCardProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
      <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 mb-3">
        <PieChart size={16} />
        Payment Distribution
      </div>
      <div className="space-y-2 text-sm text-slate-600">
        {Object.entries(byPaymentMethod).map(([method, count]) => (
          <div key={method} className="flex justify-between">
            <span>{method}</span>
            <span className="font-semibold text-slate-900">{count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

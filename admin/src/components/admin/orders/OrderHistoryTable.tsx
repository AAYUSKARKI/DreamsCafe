import type { Order, PaymentStatus } from "../../../types/api";
import StatusBadge from "../../common/StatusBadge";

interface OrderHistoryTableProps {
  orders: Order[];
  isLoading: boolean;
  error: string | null;
  formatItems: (items: Order["items"]) => string;
  paymentLabel: (value: PaymentStatus) => string;
}

export default function OrderHistoryTable({
  orders,
  isLoading,
  error,
  formatItems,
  paymentLabel,
}: OrderHistoryTableProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
          <tr>
            <th className="px-4 py-3 text-left">Order</th>
            <th className="px-4 py-3 text-left">Source</th>
            <th className="px-4 py-3 text-left">Status</th>
            <th className="px-4 py-3 text-left">Payment</th>
            <th className="px-4 py-3 text-left">Items</th>
            <th className="px-4 py-3 text-right">Total</th>
          </tr>
        </thead>
        <tbody>
          {isLoading ? (
            <tr>
              <td
                colSpan={6}
                className="px-4 py-6 text-center text-sm text-slate-500"
              >
                Loading orders...
              </td>
            </tr>
          ) : error ? (
            <tr>
              <td
                colSpan={6}
                className="px-4 py-6 text-center text-sm text-rose-500"
              >
                {error}
              </td>
            </tr>
          ) : orders.length === 0 ? (
            <tr>
              <td
                colSpan={6}
                className="px-4 py-6 text-center text-sm text-slate-500"
              >
                No orders found for the selected filters.
              </td>
            </tr>
          ) : (
            orders.map((order) => (
              <tr key={order.id} className="border-t border-slate-100">
                <td className="px-4 py-3">
                  <p className="font-semibold text-slate-800">
                    #{order.shortId}
                  </p>
                  <p className="text-xs text-slate-500">
                    {new Date(order.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </p>
                </td>
                <td className="px-4 py-3">
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                    {order.source === "POS" ? "POS" : "Delivery"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <StatusBadge label={order.status} />
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-col gap-1">
                    <StatusBadge label={paymentLabel(order.paymentStatus)} />
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                      {order.paymentMethod}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {formatItems(order.items)}
                </td>
                <td className="px-4 py-3 text-right font-semibold text-slate-800">
                  NPR {Number(order.grandTotal).toFixed(2)}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

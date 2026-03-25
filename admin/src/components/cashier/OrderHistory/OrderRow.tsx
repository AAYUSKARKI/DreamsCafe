import type { Order } from "../../../types/order";
import { formatTime } from "../../../utils";

interface Props {
  order: Order;
}

const statusStyles: Record<string, string> = {
  completed: "text-green-500",
  cancelled: "text-red-500",
};

export default function OrderRow({ order }: Props) {
  console.log("order ko ho",order);
  const statusKey = order.status.toLowerCase();
  const statusClass = statusStyles[statusKey] ?? "text-gray-500";
  const orderDate = new Date(order.createdAt);

  return (
    <tr className="hover:bg-gray-50 transition-colors">
      <td className="py-3.5 px-4 font-medium text-gray-700">
        #{order.shortId}
      </td>

      <td className="py-3.5 px-4 text-gray-600">
        {order.items.map((item, index) => (
          <span key={`${item.name}-${index}`}>
            {item.qty > 1 && (
              <span className="text-gray-400">{item.qty}x </span>
            )}
            {item.name}
            {index < order.items.length - 1 && (
              <span className="text-gray-300 mx-1.5">/</span>
            )}
          </span>
        ))}
      </td>

      <td className={`py-3.5 px-4 ${statusClass}`}>{order.status}</td>

      <td className="py-3.5 px-4 text-gray-400 tabular-nums">
        {formatTime(orderDate)}
      </td>

      <td className="py-3.5 px-4 text-right font-semibold text-gray-800">
        NPR {order.total.toFixed(2)}
      </td>

      <td className="py-3.5 px-4 text-gray-400">
        {order.source}
      </td>
    </tr>
  );
}

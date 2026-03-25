import type { Order } from "../../../types/order";
import OrderRow from "./OrderRow";

interface Props {
  orders: Order[];
}

export default function OrderTable({ orders }: Props) {
  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">

      <table className="w-full text-sm">

        <thead>
          <tr className="bg-gray-50 border-b border-gray-200">
            <th className="py-3 px-4 text-left text-xs text-gray-400 uppercase">
              Order No
            </th>

            <th className="py-3 px-4 text-left text-xs text-gray-400 uppercase">
              Items
            </th>


            <th className="py-3 px-4 text-left text-xs text-gray-400 uppercase">
              Status
            </th>

            <th className="py-3 px-4 text-left text-xs text-gray-400 uppercase">
              Time
            </th>

            <th className="py-3 px-4 text-right text-xs text-gray-400 uppercase">
              Total
            </th>
            
            <th className="py-3 px-4 text-left text-xs text-gray-400 uppercase">
              source
            </th>
          </tr>
        </thead>

        <tbody>
          {orders.map((o) => (
            <OrderRow key={o.id} order={o} />
          ))}
        </tbody>

      </table>

    </div>
  );
}

import type { Order } from "../../../types/order";
import OrderRow from "./OrderRow";

interface Props {
  orders: Order[];
}

export default function OrderTable({ orders }: Props) {
  if (orders.length === 0) {
    return <p className="py-12 text-center text-sm text-slate-500">No orders in this period yet.</p>;
  }
  return (
    <ul className="space-y-2 text-[#33261a]">
      {orders.map((o, idx) => (
        <OrderRow index={idx} key={o.id} order={o} />
      ))}
    </ul>
  );
}
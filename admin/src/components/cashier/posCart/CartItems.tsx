import type{ CartItem } from "../../../types/cart";
import CartItemCard from "./CartItemCard";

interface Props {
  items: CartItem[];
  updateQty: (id: string | number, delta: number) => void;
  removeItem: (id: string | number) => void;
}

export default function CartItems({ items, updateQty, removeItem }: Props) {
  return (
    <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
      {items.map((item) => (
        <CartItemCard
          key={item.id}
          item={item}
          updateQty={updateQty}
          removeItem={removeItem}
        />
      ))}
    </div>
  );
}
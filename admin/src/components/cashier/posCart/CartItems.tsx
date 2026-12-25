import type { CartItem } from "../../../types/cart";
import CartItemCard from "./CartItemCard";

interface Props {
  items: CartItem[];
  updateQty: (key: string, delta: number) => void;
  removeItem: (key: string) => void;
}

export default function CartItems({ items, updateQty, removeItem }: Props) {
  return (
    <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
      {items.map((item) => (
        <CartItemCard
          key={item.key}
          item={item}
          updateQty={updateQty}
          removeItem={removeItem}
        />
      ))}
    </div>
  );
}
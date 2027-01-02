import { useEffect, useRef, type ReactNode } from "react";
import { AnimatePresence } from "motion/react";
import { Coffee } from "lucide-react";
import type { CartItem } from "../../../types/cart";
import CartItemCard from "./CartItemCard";

interface Props {
  items: CartItem[];
  updateQty: (key: string, delta: number) => void;
  removeItem: (key: string) => void;
  /** Shown in place of the hint when the order is empty */
  empty?: ReactNode;
}

export default function CartItems({ items, updateQty, removeItem, empty }: Props) {
  const listRef = useRef<HTMLDivElement>(null);
  const size = useRef(items.length);

  // Keep a newly added line in view
  useEffect(() => {
    const list = listRef.current;
    if (list && items.length > size.current) list.scrollTo({ top: list.scrollHeight, behavior: "smooth" });
    size.current = items.length;
  }, [items.length]);

  return (
    <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-4">
      {items.length === 0 && (empty ?? (
        <div className="flex h-full flex-col items-center justify-center gap-2 text-center text-[#33261a]/50">
          <Coffee size={36} />
          <p className="text-sm">Tap a dish to start an order</p>
        </div>
      ))}
      <ul>
        <AnimatePresence mode="popLayout" initial={false}>
          {items.map((item) => (
            <CartItemCard key={item.key} item={item} updateQty={updateQty} removeItem={removeItem} />
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}
import { forwardRef } from "react";
import { motion } from "motion/react";
import { Minus, Plus, Trash2 } from "lucide-react";
import type { CartItem } from "../../../types/cart";
import { Thumb, lineImages } from "../posCart/POSLines";

interface Props {
  item: CartItem;
  updateQty: (key: string, delta: number) => void;
  removeItem: (key: string) => void;
}

const step = "flex size-8 items-center justify-center rounded-full border border-[#d9c7a3] bg-white hover:bg-[#f3e9d2]";

const CartItemCard = forwardRef<HTMLLIElement, Props>(function CartItemCard(
  { item, updateQty, removeItem },
  ref
) {
  const last = item.quantity <= 1;
  return (
    <motion.li
      ref={ref}
      layout
      initial={{ opacity: 0, x: -24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 60 }}
      className="flex items-center gap-2 border-b border-dotted border-[#d9c7a3] py-2.5"
    >
      <Thumb src={lineImages.get(item.key)} name={item.name} className="size-10" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold leading-tight">{item.name}</p>
        <p className="text-xs text-[#33261a]/60">
          {item.variantName && `${item.variantName} · `}
          {Number(item.price)}
        </p>
      </div>
      <button
        type="button"
        className={step}
        aria-label={last ? `Remove ${item.name}` : `One fewer ${item.name}`}
        onClick={() => (last ? removeItem(item.key) : updateQty(item.key, -1))}
      >
        {last ? <Trash2 size={14} className="text-rose-600" /> : <Minus size={14} />}
      </button>
      <motion.span key={item.quantity} initial={{ scale: 1.5 }} animate={{ scale: 1 }} className="w-5 text-center text-sm font-bold tabular-nums">
        {item.quantity}
      </motion.span>
      <button type="button" className={step} aria-label={`One more ${item.name}`} onClick={() => updateQty(item.key, 1)}>
        <Plus size={14} />
      </button>
      <span className="w-12 text-right text-sm font-bold tabular-nums">
        {(Number(item.price) * item.quantity).toFixed(0)}
      </span>
    </motion.li>
  );
});

export default CartItemCard;
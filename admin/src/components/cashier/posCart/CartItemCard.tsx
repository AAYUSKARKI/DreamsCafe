// cart item card displays a single item in POS panel
import { Minus, Plus, Trash2 } from "lucide-react";
import type { CartItem } from "../../../types/cart";

interface Props {
  item: CartItem;
  updateQty: (id: string | number, delta: number) => void;
  removeItem: (id: string | number) => void;
}

export default function CartItemCard({ item, updateQty, removeItem }: Props) {
  return (
    <div className="flex items-center gap-3 bg-white/4 rounded-xl p-3">

      <div className="w-10 h-10 flex items-center justify-center text-lg">
        {item.emoji}
      </div>

      <div className="flex-1">
        <p className="text-sm font-semibold">{item.name}</p>
        <p className="text-xs text-white/40">${Number(item.price).toFixed(2)}</p>
      </div>

      <div className="flex items-center gap-2">
        <button onClick={() => updateQty(item.id, -1)}>
          <Minus size={12}/>
        </button>

        <span>{item.quantity}</span>

        <button onClick={() => updateQty(item.id, 1)}>
          <Plus size={12}/>
        </button>
      </div>

      <div className="text-right">
        <p className="text-sm font-bold">
          ${(Number(item.price) * item.quantity).toFixed(2)}
        </p>

        <button onClick={() => removeItem(item.id)}>
          <Trash2 size={12}/>
        </button>
      </div>
    </div>
  );
}
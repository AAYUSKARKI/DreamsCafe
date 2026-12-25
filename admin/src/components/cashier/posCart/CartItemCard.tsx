// cart item card displays a single item in POS panel
import { Minus, Plus, Trash2 } from "lucide-react";
import type { CartItem } from "../../../types/cart";

interface Props {
  item: CartItem;
  updateQty: (key: string, delta: number) => void;
  removeItem: (key: string) => void;
}

export default function CartItemCard({ item, updateQty, removeItem }: Props) {
  return (
    <div className="flex items-center  gap-3 bg-amber-200 rounded-xl p-3">
      <div className="flex-1">
        <p className="text-xs font-semibold">{item.name}</p>
        {item.variantName && (
          <p className="text-xs text-slate-700">{item.variantName}</p>
        )}
        <p className="text-xs text-slate-500">
          NPR {Number(item.price).toFixed(2)}
        </p>
      </div>

      <div className="flex bg-slate-100 p-1 rounded-sm items-center gap-4">
        <button onClick={() => updateQty(item.key, -1)}>
          <Minus size={12} />
        </button>

        <span>{item.quantity}</span>

        <button onClick={() => updateQty(item.key, 1)}>
          <Plus size={12} />
        </button>
      </div>

      <div className="flex gap-2 text-right">
        <p className="text-xs font-bold">
          NPR {(Number(item.price) * item.quantity).toFixed(2)}
        </p>

        <button onClick={() => removeItem(item.key)} className="bg-slate-100 text-red-600 p-2">
          <Trash2 size={12} />
        </button>
      </div>
    </div>
  );
}

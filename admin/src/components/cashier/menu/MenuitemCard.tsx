import { memo, useState } from "react";
import { Plus, X } from "lucide-react";
import type { MenuItem, MenuItemVariant } from "../../../types";
import { useCartActions } from "../../../contexts/CartContext";
import { toCartItem } from "../../../lib/cart";

interface Props {
  item: MenuItem;
}

function MenuItemCard({ item }: Props) {
  const { addItem } = useCartActions();
  const [imageError, setImageError] = useState(false);
  const [isPicking, setIsPicking] = useState(false);

  const variants = [...(item.variants ?? [])].sort(
    (a, b) => a.displayOrder - b.displayOrder
  );
  const hasVariants = variants.length > 0;
  const available = variants.filter((v) => v.isAvailable);
  const canSell = item.isAvailable && (!hasVariants || available.length > 0);

  const prices = (available.length ? available : variants).map((v) => Number(v.price));
  const minPrice = hasVariants ? Math.min(...prices) : Number(item.price);
  const isRange = hasVariants && Math.max(...prices) !== minPrice;

  const add = (variant: MenuItemVariant | null) => {
    addItem(toCartItem(item, variant));
    setIsPicking(false);
  };

  const handleSelect = () => {
    if (!canSell) return;
    if (hasVariants) setIsPicking(true);
    else add(null);
  };

  return (
    <div
      onClick={handleSelect}
      className="relative bg-white shadow rounded-lg p-4 cursor-pointer hover:shadow-lg transition-shadow"
    >
      <div className="relative w-full h-30 bg-gray-100 rounded overflow-hidden">
        {item.image && !imageError ? (
          <img
            src={item.image}
            alt={item.name}
            className="w-full h-full object-cover"
            onError={() => setImageError(true)}
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">
            No image
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          handleSelect();
        }}
        disabled={!canSell}
        className="absolute top-2 right-2 bg-amber-900 text-white rounded-full p-1 hover:bg-amber-800 focus:outline-none disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        aria-label={hasVariants ? "Choose variant" : "Add to cart"}
      >
        <Plus className="h-4 w-4" />
      </button>

      <div className="mt-3">
        <h3 className="font-semibold text-xs line-clamp-2">{item.name}</h3>

        <div className="flex justify-between mt-2">
          <span className="text-sm">
            {isRange ? "From " : ""}NPR {minPrice.toFixed(2)}
          </span>

          {item.isVeg ? (
            <span className="text-green-600 text-xs">Veg</span>
          ) : (
            <span className="text-red-600 text-xs">Non-Veg</span>
          )}
          {!canSell && <span className="text-gray-500 text-xs italic">Sold out</span>}
        </div>
      </div>

      {isPicking && (
        <div
          onClick={(event) => event.stopPropagation()}
          className="absolute inset-0 z-10 bg-white rounded-lg p-3 flex flex-col gap-2 cursor-default"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold line-clamp-1">{item.name}</p>
            <button type="button" onClick={() => setIsPicking(false)} aria-label="Close">
              <X size={14} />
            </button>
          </div>
          <div className="flex-1 min-h-0 overflow-y-auto space-y-1">
            {variants.map((variant) => (
              <button
                key={variant.id}
                type="button"
                disabled={!item.isAvailable || !variant.isAvailable}
                onClick={() => add(variant)}
                className="w-full flex justify-between gap-2 rounded-lg border border-slate-200 px-2 py-2 text-xs hover:bg-amber-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span>{variant.name}</span>
                <span className="font-semibold">NPR {Number(variant.price).toFixed(2)}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default memo(MenuItemCard);
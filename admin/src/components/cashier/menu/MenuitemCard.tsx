import { memo, type KeyboardEvent, type MouseEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Minus } from "lucide-react";
import type { MenuItem, MenuItemVariant } from "../../../types";
import { useCartActions, useCartItems } from "../../../contexts/CartContext";
import { toCartItem } from "../../../lib/cart";
import { Thumb, flyToOrder, lineImages } from "../posCart/POSLines";

interface Props {
  item: MenuItem;
  /** How many of this dish are on the order */
  inCart?: number;
}

const diet = (veg: boolean) => (
  <span role="img" aria-label={veg ? "Veg" : "Non-veg"} className={`size-2 shrink-0 rounded-full ${veg ? "bg-green-600" : "bg-red-600"}`} />
);

const leader = <span className="min-w-3 flex-1 translate-y-1 border-b border-dotted border-[#8a6a3b]/40" />;

function useAdd(item: MenuItem) {
  const { addItem } = useCartActions();
  return (variant: MenuItemVariant | null) => (event: MouseEvent<HTMLButtonElement>) => {
    const line = toCartItem(item, variant);
    if (item.image) lineImages.set(line.key, item.image);
    addItem(line);
    flyToOrder(event.currentTarget);
  };
}

// Variant buttons show their own count, so the cashier sees what was picked
function Options({ item, variants, canSell }: { item: MenuItem; variants: MenuItemVariant[]; canSell: boolean }) {
  const cart = useCartItems();
  const add = useAdd(item);
  const many = variants.filter((v) => v.isAvailable).length > 1;

  const arrows = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const buttons = [...e.currentTarget.querySelectorAll<HTMLButtonElement>("button:not(:disabled)")];
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
    buttons[(at + (e.key === "ArrowRight" ? 1 : -1) + buttons.length) % buttons.length]?.focus();
    e.preventDefault();
  };

  return (
    <div role="group" aria-label={`${item.name} options`} onKeyDown={arrows} className="mt-1.5 flex flex-wrap gap-2">
      {variants.map((variant) => {
        const count = cart.find((l) => l.key === toCartItem(item, variant).key)?.quantity ?? 0;
        const sellable = canSell && variant.isAvailable;
        return (
          <motion.button
            key={variant.id}
            type="button"
            data-pos-add
            data-name={`${item.name} ${variant.name}`}
            data-variant={variant.name}
            data-sized={many ? "" : undefined}
            whileTap={{ scale: 0.92 }}
            disabled={!sellable}
            onClick={add(variant)}
            className={`flex min-h-10 items-center gap-2 rounded-full border px-3 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b2a1c] disabled:line-through disabled:opacity-40 ${
              count ? "border-[#3b2a1c] bg-[#3b2a1c] text-white" : "border-[#d9c7a3] bg-white hover:border-[#8a6a3b]"
            }`}
          >
            <span>{variant.name}</span>
            <b className="tabular-nums">{Number(variant.price)}</b>
            {count > 0 && (
              <motion.span key={count} initial={{ scale: 1.8 }} animate={{ scale: 1 }} className="flex size-5 items-center justify-center rounded-full bg-[#f3cd86] text-xs font-black text-[#3b2a1c]">
                {count}
              </motion.span>
            )}
          </motion.button>
        );
      })}
    </div>
  );
}

// One line of the menu, with its photo
function MenuItemCard({ item, inCart = 0 }: Props) {
  const { updateQty, removeItem } = useCartActions();
  const add = useAdd(item);
  const variants = [...(item.variants ?? [])].sort((a, b) => a.displayOrder - b.displayOrder);
  const hasVariants = variants.length > 0;
  const canSell = item.isAvailable && (!hasVariants || variants.some((v) => v.isAvailable));

  const takeBack = () => {
    const { key } = toCartItem(item, null);
    if (inCart > 1) updateQty(key, -1);
    else removeItem(key);
  };

  const shell = `relative break-inside-avoid rounded-2xl transition-colors ${inCart ? "bg-[#f1e4c6]" : ""} ${canSell ? "" : "opacity-45 grayscale"}`;

  if (hasVariants) {
    return (
      <li className={`${shell} flex gap-3 p-2`}>
        <Thumb src={item.image} name={item.name} />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 font-serif text-base font-semibold leading-snug">
            {diet(item.isVeg)} {item.name}
            {!canSell && <span className="text-sm italic">Sold out</span>}
          </p>
          <Options item={item} variants={variants} canSell={canSell} />
        </div>
      </li>
    );
  }

  return (
    <li className={`${shell} flex items-center`}>
      <motion.button
        type="button"
        data-pos-add
        data-name={item.name}
        whileTap={{ scale: 0.98 }}
        disabled={!canSell}
        onClick={add(null)}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl p-2 text-left hover:bg-[#f3e9d2] focus-visible:outline-2 focus-visible:outline-[#8a6a3b] disabled:cursor-not-allowed"
      >
        <Thumb src={item.image} name={item.name} />
        {diet(item.isVeg)}
        <span className="font-serif text-base font-semibold leading-snug">{item.name}</span>
        {leader}
        <span className="whitespace-nowrap font-serif text-lg font-bold tabular-nums">{canSell ? Number(item.price) : "Sold out"}</span>
      </motion.button>
      <AnimatePresence initial={false}>
        {inCart > 0 && (
          <motion.div initial={{ width: 0, opacity: 0 }} animate={{ width: "auto", opacity: 1 }} exit={{ width: 0, opacity: 0 }} className="flex items-center gap-1 overflow-hidden">
            <button type="button" onClick={takeBack} aria-label={`Take back one ${item.name}`} className="flex size-9 shrink-0 items-center justify-center rounded-full border border-[#d9c7a3] bg-white">
              <Minus size={14} />
            </button>
            <motion.span key={inCart} initial={{ scale: 1.7 }} animate={{ scale: 1 }} className="mr-2 flex size-8 shrink-0 items-center justify-center rounded-full bg-[#3b2a1c] text-sm font-bold text-white">
              {inCart}
            </motion.span>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

export default memo(MenuItemCard);
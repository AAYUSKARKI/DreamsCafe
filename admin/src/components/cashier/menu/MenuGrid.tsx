import type { MenuItem } from "../../../types";
import { useCartItems } from "../../../contexts/CartContext";
import { toCartItem } from "../../../lib/cart";
import MenuItemCard from "./MenuitemCard";
import { categoryOf, countOf, lineImages } from "../posCart/POSLines";

interface Props {
  items: MenuItem[];
  columns?: "single" | "book";
  showCategoryHeadings?: boolean;
}

export default function MenuGrid({
  items,
  columns = "single",
  showCategoryHeadings = true,
}: Props) {
  const cart = useCartItems();
  const quantities = new Map(cart.map((line) => [line.key, line.quantity]));

  const groups = new Map<string, MenuItem[]>();
  for (const item of items) {
    if (!item.isActive) continue;
    // Lets an order restored after a reload find its photos
    if (item.image) {
      for (const v of item.variants?.length ? item.variants : [null]) {
        lineImages.set(toCartItem(item, v).key, item.image);
      }
    }
    const group = groups.get(categoryOf(item));
    if (group) group.push(item);
    else groups.set(categoryOf(item), [item]);
  }

  if (groups.size === 0) {
    return (
      <p className="py-16 text-center font-serif italic text-[#33261a]/60">
        No dishes match.
      </p>
    );
  }

  const gridClass =
    columns === "book"
      ? "grid grid-cols-1 items-start gap-x-8 gap-y-2 xl:grid-cols-2"
      : "grid grid-cols-1 items-start gap-x-6 gap-y-1 2xl:grid-cols-2";

  return (
    <div className="pb-4">
      {[...groups].map(([category, dishes]) => (
        <section
          key={category}
          aria-label={category}
          className={showCategoryHeadings ? "pt-4" : ""}
        >
          {showCategoryHeadings && (
            <h2 className="mb-2 flex items-center gap-3 font-serif text-lg font-bold uppercase tracking-[0.2em] text-[#8a6a3b]">
              {category}
              <span className="h-px flex-1 bg-[#d9c7a3]" />
            </h2>
          )}
          <ul className={gridClass}>
            {dishes.map((item) => (
              <MenuItemCard
                key={item.id}
                item={item}
                inCart={countOf(item, quantities)}
              />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
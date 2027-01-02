import { useState } from "react";
import type { MenuItem } from "../../../types";
import { toCartItem } from "../../../lib/cart";

/** Photos by cart line, so the order can show the same picture as the menu */
export const lineImages = new Map<string, string>();

export type Categorised = MenuItem & { category?: { name?: string | null } | null };

export const categoryOf = (
  item: MenuItem,
  categoryNames?: ReadonlyMap<string, string>,
) =>
  (item as Categorised).category?.name ??
  (item.categoryId ? categoryNames?.get(item.categoryId) : undefined) ??
  "Other";

/** "milk large" or "chickenmomo" finds "Milk Coffee Large" / "Chicken Momo" */
export function matches(name: string, query: string) {
  const n = name.toLowerCase();
  const q = query.toLowerCase().trim();
  if (!q) return true;

  const words = n.split(/\s+/);
  const wordMatch = q
    .split(/\s+/)
    .filter(Boolean)
    .every((part) => words.some((w) => w.startsWith(part)));

  const compactMatch = n.replace(/\s+/g, "").includes(q.replace(/\s+/g, ""));
  return wordMatch || n.includes(q) || compactMatch;
}

/** How many of this dish are on the order, all variants together */
export function countOf(item: MenuItem, quantities: Map<string, number>) {
  const variants = item.variants?.length ? item.variants : [null];
  return variants.reduce((sum, v) => sum + (quantities.get(toCartItem(item, v).key) ?? 0), 0);
}

/** A round photo, or the first letter when there is none */
export function Thumb({ src, name, className = "size-14" }: { src?: string | null; name: string; className?: string }) {
  const [broken, setBroken] = useState<string | null>(null);
  return (
    <span data-pos-thumb className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#e9dcc0] font-serif text-lg font-bold text-[#8a6a3b] ring-1 ring-[#d9c7a3] ${className}`}>
      {src && broken !== src ? (
        <img src={src} alt="" loading="lazy" onError={() => setBroken(src)} className="size-full object-cover" />
      ) : (
        name.charAt(0).toUpperCase()
      )}
    </span>
  );
}

/** The photo flies from the menu line into the order */
export function flyToOrder(from: Element) {
  const thumb = from.closest("li")?.querySelector<HTMLElement>("[data-pos-thumb]");
  const order = document.querySelector("[data-pos-ticket]");
  if (!thumb || !order || !thumb.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const a = thumb.getBoundingClientRect();
  const b = order.getBoundingClientRect();
  const ghost = thumb.cloneNode(true) as HTMLElement;
  ghost.removeAttribute("data-pos-thumb");
  ghost.setAttribute("aria-hidden", "true");
  Object.assign(ghost.style, {
    position: "fixed", left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px`,
    zIndex: "60", pointerEvents: "none", margin: "0",
  });
  document.body.appendChild(ghost);
  const x = b.left + b.width / 2 - a.left - a.width / 2;
  const y = b.top + 90 - a.top;
  ghost.animate(
    [
      { transform: "translate(0,0) scale(1)", opacity: 1 },
      { transform: `translate(${x * 0.5}px, ${y * 0.5 - 60}px) scale(1.1)`, opacity: 1, offset: 0.5 },
      { transform: `translate(${x}px, ${y}px) scale(0.25)`, opacity: 0.2 },
    ],
    { duration: 480, easing: "ease-in-out" }
  ).onfinish = () => ghost.remove();
}
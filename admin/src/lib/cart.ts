import type { MenuItem, MenuItemVariant } from "../types";
import type { OrderItemInput } from "../types/api";
import type { CartItem } from "../types/cart";

export function toCartItem(
  item: MenuItem,
  variant: MenuItemVariant | null = null,
  category = item.category?.name ?? "",
): CartItem {
  return {
    key: `${item.id}:${variant?.id ?? "base"}`,
    menuItemId: item.id,
    variantId: variant?.id ?? null,
    name: item.name,
    variantName: variant?.name ?? null,
    category,
    price: variant?.price ?? item.price,
    quantity: 1,
  };
}

export const toOrderItems = (cart: CartItem[]): OrderItemInput[] =>
  cart.map(({ menuItemId, variantId, quantity, notes }) => ({
    menuItemId,
    variantId,
    quantity,
    notes,
  }));

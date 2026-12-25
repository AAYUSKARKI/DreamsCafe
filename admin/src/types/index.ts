// Entity types: mirror the server's Zod response schemas.
// Decimal and Date values arrive as strings in JSON.

import type { UserRole } from "./api";

export type { Order, OrderItem } from "./api";

export interface User {
  id: string;
  role: UserRole;
  name: string;
}

export interface Category {
  id: string;
  name: string;
  description: string | null;
  displayOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MenuItemVariant {
  id: string;
  menuItemId: string;
  name: string;
  price: string;
  isAvailable: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string | null;
  /** Base price, used when no variant is selected */
  price: string;
  image: string | null;
  isVeg: boolean;
  isAvailable: boolean;
  isActive: boolean;
  displayOrder: number;
  sku: string | null;
  preparationTime: number | null;
  categoryId: string;
  variants: MenuItemVariant[];
  createdAt: string;
  updatedAt: string;
  /** Not in MenuItemResponseSchema; present only if the endpoint includes it */
  category?: Category;
}

/** CategoryWithItemsResponseSchema: nested items carry no variants */
export interface CategoryWithItems extends Category {
  items: Omit<MenuItem, "variants" | "category">[];
}
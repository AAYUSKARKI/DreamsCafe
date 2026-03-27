import type { Category, MenuItem } from "../../../types";

export interface ItemFormState {
  name: string;
  description: string;
  price: string;
  categoryId: string;
  imageFile: File | null;
  isVeg: boolean;
  isAvailable: boolean;
}

export interface CategoryFormState {
  name: string;
}

export interface ItemFormErrors {
  name?: string;
  price?: string;
  categoryId?: string;
  imageFile?: string;
}

export interface CategoryFormErrors {
  name?: string;
}

export interface MenuCatalogData {
  categories: Category[];
  menuItems: MenuItem[];
}

export type { PaymentMethod } from "./api";

export interface CartItem {
  /** menuItemId + variantId, so each variant gets its own cart line */
  key: string;
  menuItemId: string;
  variantId: string | null;
  name: string;
  variantName: string | null;
  category: string;
  price: string;
  quantity: number;
  notes?: string;
  emoji?: string;
}
export interface CartItem {
  // use string ids to match menu items (UUID); allow number for legacy or external sources
  id: string | number;
  name: string;
  category: string;
  price: number | string;
  quantity: number;
  emoji?: string;
}

// standardized payment method used across POS
export type PaymentMethod = "cash" | "card" | "qr";

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { MenuItem, MenuItemVariant, CartItem } from '../types';
import { formatPrice, toNumber } from '../lib';

interface CartContextType {
  items: CartItem[];
  addToCart: (menuItem: MenuItem, quantity?: number, variant?: MenuItemVariant) => void;
  removeFromCart: (lineId: string) => void;
  updateQuantity: (lineId: string, quantity: number) => void;
  clearCart: () => void;
  itemCount: number;
  subtotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const STORAGE_KEY = 'dreams_cafe_cart';
const MAX_QUANTITY = 50; // same limit as the server

// Carts saved before variants existed have no menuItemId or variantId
function loadCart(): CartItem[] {
  if (typeof window === 'undefined') return [];

  try {
    const stored: CartItem[] = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    return stored.map((item) => ({
      ...item,
      menuItemId: item.menuItemId ?? item.id,
      variantId: item.variantId ?? null,
    }));
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadCart);

  // Persist cart to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addToCart = (
    menuItem: MenuItem,
    quantity: number = 1,
    variant?: MenuItemVariant,
  ) => {
    // Each variant of an item gets its own cart line
    const lineId = variant ? `${menuItem.id}:${variant.id}` : menuItem.id;

    setItems((currentItems) => {
      const existingItem = currentItems.find((item) => item.id === lineId);

      if (existingItem) {
        return currentItems.map((item) =>
          item.id === lineId
            ? { ...item, quantity: Math.min(item.quantity + quantity, MAX_QUANTITY) }
            : item
        );
      }

      const newItem: CartItem = {
        id: lineId,
        menuItemId: menuItem.id,
        variantId: variant?.id ?? null,
        name: variant ? `${menuItem.name} (${variant.name})` : menuItem.name,
        image: menuItem.image ?? '',
        price: formatPrice(variant?.price ?? menuItem.price),
        quantity: Math.min(quantity, MAX_QUANTITY),
        description: menuItem.description ?? '',
        addedAt: new Date().toISOString(),
      };

      return [...currentItems, newItem];
    });
  };

  const removeFromCart = (lineId: string) => {
    setItems((currentItems) => currentItems.filter((item) => item.id !== lineId));
  };

  const updateQuantity = (lineId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(lineId);
      return;
    }

    setItems((currentItems) =>
      currentItems.map((item) =>
        item.id === lineId
          ? { ...item, quantity: Math.min(quantity, MAX_QUANTITY) }
          : item
      )
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const subtotal = items.reduce(
    (sum, item) => sum + toNumber(item.price) * item.quantity,
    0,
  );

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        itemCount,
        subtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
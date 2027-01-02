import { useEffect, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { MotionConfig } from "motion/react";
import CartHeader from "./cartHeader";
import CartItems from "./CartItems";
import CartSummary from "./CartSummary";
import CheckoutButton from "./CartCheckout";
import PaymentPanel, { type Sale } from "./PaymentPanel";
import LastSale from "./LastSale";
import { useCartActions, useCartItems } from "../../../contexts/CartContext";
import type { PaymentMethod } from "../../../types/cart";
import { toOrderItems } from "../../../lib/cart";
import { api } from "../../../services/api";
import { queryKeys } from "../../../lib/queryClient";
import { invalidateAndBroadcast } from "../../../lib/queryBroadcast";

export default function POS() {
  const items = useCartItems();
  const { updateQty, removeItem, clearCart } = useCartActions();
  const queryClient = useQueryClient();
  const [paying, setPaying] = useState<PaymentMethod | null>(null);
  const [discountInput, setDiscountInput] = useState("");
  const [lastSale, setLastSale] = useState<Sale | null>(null);

  // The order as it is now, and as it was when it was sent
  const latest = useRef(items);
  latest.current = items;
  const sent = useRef(items);

  // Display only: the server prices the order from its own records
  const subTotal = items.reduce((sum, i) => sum + Number(i.price) * i.quantity, 0);
  const totalQty = items.reduce((s, i) => s + i.quantity, 0);
  const discount =
    Math.round(Math.min(Math.max(Number(discountInput) || 0, 0), subTotal) * 100) / 100;
  const total = Math.round((subTotal - discount) * 100) / 100;
  const paymentOpen = paying !== null && items.length > 0;

  const createPosOrderMutation = useMutation({
    mutationFn: api.orders.createPos,
    onSuccess: () => {
      // Not awaited: a slow refetch should not hold the counter up
      void Promise.all([
        invalidateAndBroadcast(queryClient, queryKeys.orders.all),
        invalidateAndBroadcast(queryClient, queryKeys.orderStats.all),
        invalidateAndBroadcast(queryClient, queryKeys.reports.all),
      ]);
    },
  });

  const resetCart = () => {
    clearCart();
    setDiscountInput("");
    setPaying(null);
  };

  // Removes what was sold. Dishes tapped while saving stay for the next customer.
  const finish = (sale: Sale) => {
    for (const sold of sent.current) {
      const now = latest.current.find((i) => i.key === sold.key);
      if (!now) continue;
      if (now.quantity > sold.quantity) updateQty(sold.key, -sold.quantity);
      else removeItem(sold.key);
    }
    setDiscountInput("");
    setPaying(null);
    setLastSale(sale);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const method = e.key === "F2" ? "CASH" : e.key === "F4" ? "QR" : null;
      if (!method || items.length === 0 || paying) return;
      e.preventDefault();
      (document.activeElement as HTMLElement | null)?.blur();
      setPaying(method);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [items.length, paying]);

  return (
    <MotionConfig reducedMotion="user">
      <div data-pos-ticket className="flex h-full min-h-0 w-full flex-col bg-[#fdf8ec] text-[#33261a]">
        {paymentOpen ? (
          <PaymentPanel
            key={paying}
            method={paying}
            total={total}
            onBack={() => setPaying(null)}
            onConfirm={() => {
              sent.current = items;
              return createPosOrderMutation.mutateAsync({
                items: toOrderItems(items),
                paymentMethod: paying,
                discount,
              });
            }}
            onPaid={finish}
          />
        ) : (
          <>
            <CartHeader clearall={resetCart} count={totalQty} />
            {items.length > 0 && lastSale && lastSale.change > 0 && (
              <p className="bg-[#f3e9d2] px-4 py-1.5 text-xs">
                Last sale{lastSale.number ? ` #${lastSale.number}` : ""}: give back NPR {lastSale.change.toFixed(2)}
              </p>
            )}
            <CartItems
              items={items}
              updateQty={updateQty}
              removeItem={removeItem}
              empty={lastSale ? <LastSale sale={lastSale} /> : undefined}
            />
            <CartSummary
              totalQty={totalQty}
              totalItems={items.length}
              subTotal={subTotal}
              discountInput={discountInput}
              onDiscountChange={setDiscountInput}
              total={total}
            />
            <CheckoutButton
              disabled={items.length === 0}
              onCharge={(method) => {
                (document.activeElement as HTMLElement | null)?.blur();
                setPaying(method);
              }}
            />
          </>
        )}
      </div>
    </MotionConfig>
  );
}
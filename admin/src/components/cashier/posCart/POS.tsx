import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import CartHeader from "./cartHeader";
import CartItems from "./CartItems";
import CartSummary from "./CartSummary";
import CheckoutButton from "./CartCheckout";
import PaymentMethodSelector from "./PaymentMethodSelector";
import CheckoutModal from "./CheckoutModal";
import { useCartActions, useCartItems } from "../../../contexts/CartContext";
import type { PaymentMethod } from "../../../types/cart";
import { toOrderItems } from "../../../lib/cart";
import { api } from "../../../services/api";
import { queryKeys } from "../../../lib/queryClient";
import { invalidateAndBroadcast } from "../../../lib/queryBroadcast";
import { notifyOrder } from "../../../utils/notificationHandler";

export default function POS() {
  const items = useCartItems();
  const { updateQty, removeItem, clearCart } = useCartActions();
  const queryClient = useQueryClient();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("CASH");
  const [discountInput, setDiscountInput] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Display only: the server prices the order from its own records
  const subTotal = items.reduce((sum, i) => sum + Number(i.price) * i.quantity, 0);
  const totalQty = items.reduce((s, i) => s + i.quantity, 0);
  const discount =
    Math.round(Math.min(Math.max(Number(discountInput) || 0, 0), subTotal) * 100) / 100;
  const total = Math.round((subTotal - discount) * 100) / 100;

  const createPosOrderMutation = useMutation({
    mutationFn: api.orders.createPos,
    onSuccess: () => {
      // Not awaited: a slow refetch should not hold the checkout open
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
  };

  return (
    <div className="flex flex-col h-full w-full">
      <CartHeader clearall={resetCart} />

      <CartItems items={items} updateQty={updateQty} removeItem={removeItem} />

      <CartSummary
        totalQty={totalQty}
        totalItems={items.length}
        subTotal={subTotal}
        discountInput={discountInput}
        onDiscountChange={setDiscountInput}
        total={total}
      />

      <PaymentMethodSelector method={paymentMethod} onChange={setPaymentMethod} />

      <CheckoutButton
        total={total}
        disabled={items.length === 0}
        paymentMethod={paymentMethod}
        onCheckout={() => setIsModalOpen(true)}
      />

      {isModalOpen && (
        <CheckoutModal
          onClose={() => setIsModalOpen(false)}
          onPaid={() => {
            setIsModalOpen(false);
            resetCart();
            notifyOrder.created();
          }}
          items={items}
          subTotal={subTotal}
          discount={discount}
          total={total}
          paymentMethod={paymentMethod}
          onConfirm={() =>
            createPosOrderMutation.mutateAsync({
              items: toOrderItems(items),
              paymentMethod,
              discount,
            })
          }
        />
      )}
    </div>
  );
}
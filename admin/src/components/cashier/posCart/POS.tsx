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
import { handleError } from "../../../utils/errorHandler";
import { notifyOrder } from "../../../utils/notificationHandler";

export default function POS() {
  const items = useCartItems();
  const { updateQty, removeItem, clearCart } = useCartActions();
  const queryClient = useQueryClient();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("CASH");
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Display only: the server should price the order from its own records
  const total = items.reduce((sum, i) => sum + Number(i.price) * i.quantity, 0);
  const totalQty = items.reduce((s, i) => s + i.quantity, 0);

  const createPosOrderMutation = useMutation({
    mutationFn: api.orders.createPos,
    onSuccess: async () => {
      clearCart();
      notifyOrder.created();

      await Promise.all([
        invalidateAndBroadcast(queryClient, queryKeys.orders.all),
        invalidateAndBroadcast(queryClient, queryKeys.orderStats.all),
        invalidateAndBroadcast(queryClient, queryKeys.reports.all),
      ]);
    },
  });

  const handleConfirmPayment = async () => {
    try {
      await createPosOrderMutation.mutateAsync({
        items: toOrderItems(items),
        paymentMethod,
      });
      return true;
    } catch (error) {
      const errorMsg = handleError("POS order creation", error);
      notifyOrder.error(errorMsg);
      return false;
    }
  };

  return (
    <div className="flex flex-col h-full w-full">
      <CartHeader clearall={clearCart} />

      <CartItems items={items} updateQty={updateQty} removeItem={removeItem} />

      <CartSummary totalQty={totalQty} totalItems={items.length} total={total} />

      <PaymentMethodSelector method={paymentMethod} onChange={setPaymentMethod} />

      <CheckoutButton
        total={total}
        disabled={items.length === 0}
        paymentMethod={paymentMethod}
        onCheckout={() => setIsModalOpen(true)}
      />

      <CheckoutModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        items={items}
        total={total}
        paymentMethod={paymentMethod}
        onConfirm={handleConfirmPayment}
      />
    </div>
  );
}

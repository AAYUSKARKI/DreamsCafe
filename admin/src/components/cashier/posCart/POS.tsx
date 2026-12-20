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
import type { PaymentMethod as ApiPaymentMethod } from "../../../types/api";
import { api } from "../../../services/api";
import { queryKeys } from "../../../lib/queryClient";
import { invalidateAndBroadcast } from "../../../lib/queryBroadcast";
import { handleError } from "../../../utils/errorHandler";
import { notifyOrder } from "../../../utils/notificationHandler";

export default function POS() {
  const items = useCartItems();
  const { updateQty, removeItem, clearCart } = useCartActions();
  const queryClient = useQueryClient();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");
  const [isModalOpen, setIsModalOpen] = useState(false);

  // subtotal, tax etc. unchanged

  const subtotal = items.reduce((sum, i) => sum + Number(i.price) * i.quantity, 0);
  
  const total = subtotal;

  const totalQty = items.reduce((s, i) => s + i.quantity, 0);
  const paymentMethodMap: Record<PaymentMethod, ApiPaymentMethod> = {
    cash: "CASH",
    qr: "FONEPAY",
    card: "ESEWA",
  };

  const handleCheckout = () => {
    setIsModalOpen(true);
  };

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
    const payload = {
      items: items.map((item) => ({
        menuItemId: String(item.id),
        quantity: item.quantity,
      })),
      paymentMethod: paymentMethodMap[paymentMethod],
    };

    console.log("Checkout payload:", payload);
    try {
      const response = await createPosOrderMutation.mutateAsync(payload);
      console.log("Order created:", response);
      return true;
    } catch (error) {
      const errorMsg = handleError("POS order creation", error);
      console.error("Failed to create POS order:", errorMsg);
      notifyOrder.error(errorMsg);
      return false;
    }
  };

  return (
    <div className="flex flex-col h-full w-full">
      <CartHeader clearall={clearCart} />

      <CartItems items={items} updateQty={updateQty} removeItem={removeItem}  />

      <CartSummary
        totalQty={totalQty}
        totalItems={items.length}
        total={total}
      />
      <PaymentMethodSelector
        method={paymentMethod}
        onChange={setPaymentMethod}
      />

      <CheckoutButton
        total={total}
        disabled={items.length === 0}
        paymentMethod={paymentMethod}
        onCheckout={handleCheckout}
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

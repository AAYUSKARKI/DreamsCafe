import { useState } from "react";
import CartHeader from "./cartHeader";
import CartItems from "./CartItems";
import CartSummary from "./CartSummary";
import CheckoutButton from "./CartCheckout";
import PaymentMethodSelector from "./PaymentMethodSelector";
import CheckoutModal from "./CheckoutModal";
import { useCartActions, useCartItems } from "../../../contexts/CartContext";
import type { PaymentMethod } from "../../../types/cart";

export default function POS() {
  const items = useCartItems();
  const { updateQty, removeItem, clearCart } = useCartActions();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");
  const [isModalOpen, setIsModalOpen] = useState(false);

  // subtotal, tax etc. unchanged

  const subtotal = items.reduce((sum, i) => sum + Number(i.price) * i.quantity, 0);
  
  const total = subtotal;

  const totalQty = items.reduce((s, i) => s + i.quantity, 0);

  const handleCheckout = () => {
    setIsModalOpen(true);
  };

  const handleConfirmPayment = () => {
    const payload = {
      items: items.map((item) => ({
        menuItemId: String(item.id),
        quantity: item.quantity,
      })),
      paymentMethod,
    };

    console.log("Checkout payload:", payload);
    clearCart();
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

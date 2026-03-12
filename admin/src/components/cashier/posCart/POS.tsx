import { useState } from "react";
import CartHeader from "./cartHeader";
import CartItems from "./CartItems";
import CartSummary from "./CartSummary";
import CheckoutButton from "./CartCheckout";
import PaymentMethodSelector from "./PaymentMethodSelector";
import { useCart } from "../../../contexts/CartContext";
import type { PaymentMethod } from "../../../types/cart";

export default function POS() {
  const { items, updateQty, removeItem, clearCart } = useCart();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");

  // subtotal, tax etc. unchanged

  const subtotal = items.reduce((sum, i) => sum + Number(i.price) * i.quantity, 0);
  
  const total = subtotal;

  const totalQty = items.reduce((s, i) => s + i.quantity, 0);

  const handleCheckout = () => {
    console.log("Order:", items);
    console.log("Payment:", paymentMethod);
    console.log("Total:", total);
    clearCart();
  };

  return (
    <div className="flex flex-col h-full w-full max-w-sm  ">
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
    </div>
  );
}

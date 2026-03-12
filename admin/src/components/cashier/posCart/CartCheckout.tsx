import type { PaymentMethod } from "../../../types/cart";

interface Props {
  total: number;
  disabled: boolean;
  paymentMethod: PaymentMethod;
  onCheckout: () => void;
}

export default function CheckoutButton({
  total,
  disabled,
  paymentMethod,
  onCheckout,
}: Props) {
  return (
    <div className="px-4 pb-5 pt-3">

      <button
        disabled={disabled}
        onClick={onCheckout}
        className="w-full bg-orange-500 hover:bg-orange-400 rounded-xl py-3 font-bold flex justify-between px-4"
      >
        <span>Checkout ({paymentMethod})</span>
        <span>${total.toFixed(2)}</span>
      </button>

    </div>
  );
}
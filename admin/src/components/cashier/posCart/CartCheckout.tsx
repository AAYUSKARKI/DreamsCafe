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
  const paymentLabels: Record<PaymentMethod, string> = {
    CASH: "Cash",
    QR: "QR",
  };

  return (
    <div className="px-4 pb-5 pt-3">
      <button
        disabled={disabled}
        onClick={onCheckout}
        className="w-full bg-orange-500 hover:bg-orange-400 rounded-xl py-3 font-bold flex justify-between px-4 disabled:opacity-60 disabled:cursor-not-allowed"
      >
        <span>Checkout ({paymentLabels[paymentMethod]})</span>
        <span>NPR {total.toFixed(2)}</span>
      </button>
    </div>
  );
}

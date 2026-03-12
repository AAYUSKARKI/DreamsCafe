import { CreditCard, Banknote, QrCode } from "lucide-react";

import type { PaymentMethod } from "../../../types/cart";

interface Props {
  method: PaymentMethod;
  onChange: (method: PaymentMethod) => void;
}

export default function PaymentMethodSelector({ method, onChange }: Props) {

  const base =
    "flex items-center gap-2 px-3 py-2 rounded-lg border text-sm font-medium cursor-pointer transition";

  const active =
    "bg-orange-500 text-white border-orange-500";

  const inactive =
    "border-white/20  hover:bg-white/10";

  return (
    <div className="px-4 pt-2 pb-3 space-y-2">

      <p className="text-xs  font-semibold">
        Payment Method
      </p>

      <div className="grid grid-cols-3 gap-2">

        <button
          onClick={() => onChange("cash")}
          className={`${base} ${method === "cash" ? active : inactive}`}
        >
          <Banknote size={16} />
          Cash
        </button>

        <button
          onClick={() => onChange("card")}
          className={`${base} ${method === "card" ? active : inactive}`}
        >
          <CreditCard size={16} />
          Card
        </button>

        <button
          onClick={() => onChange("qr")}
          className={`${base} ${method === "qr" ? active : inactive}`}
        >
          <QrCode size={16} />
          QR
        </button>

      </div>
    </div>
  );
}
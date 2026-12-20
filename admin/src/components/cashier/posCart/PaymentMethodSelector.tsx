import { Banknote, CreditCard, QrCode } from "lucide-react";
import type { PaymentMethod } from "../../../types/cart";

interface Props {
  method: PaymentMethod;
  onChange: (method: PaymentMethod) => void;
}

const buttonBase =
  "flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-semibold cursor-pointer transition";

const activeStyle = "bg-amber-900 text-white border-amber-900";
const inactiveStyle = "border-slate-200 hover:bg-slate-100 text-slate-600";

export default function PaymentMethodSelector({ method, onChange }: Props) {
  return (
    <div className="px-4 pt-2 pb-3 space-y-2">
      <p className="text-xs font-semibold text-slate-600">Payment Method</p>

      <div className="grid grid-cols-3 gap-2">
        <button
          onClick={() => onChange("cash")}
          className={`${buttonBase} ${
            method === "cash" ? activeStyle : inactiveStyle
          }`}
        >
          <Banknote size={14} />
          Cash
        </button>

        <button
          onClick={() => onChange("qr")}
          className={`${buttonBase} ${
            method === "qr" ? activeStyle : inactiveStyle
          }`}
        >
          <QrCode size={14} />
          QR
        </button>

        <button
          onClick={() => onChange("card")}
          className={`${buttonBase} ${
            method === "card" ? activeStyle : inactiveStyle
          }`}
        >
          <CreditCard size={14} />
          Card
        </button>
      </div>
    </div>
  );
}

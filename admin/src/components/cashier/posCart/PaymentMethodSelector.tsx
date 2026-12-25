import { Banknote, QrCode } from "lucide-react";
import type { PaymentMethod } from "../../../types/cart";

interface Props {
  method: PaymentMethod;
  onChange: (method: PaymentMethod) => void;
}

const buttonBase =
  "flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-semibold cursor-pointer transition";

const activeStyle = "bg-amber-900 text-white border-amber-900";
const inactiveStyle = "border-slate-200 hover:bg-slate-100 text-slate-600";

const options = [
  { value: "CASH", label: "Cash", Icon: Banknote },
  { value: "QR", label: "QR", Icon: QrCode },
] as const;

export default function PaymentMethodSelector({ method, onChange }: Props) {
  return (
    <div className="px-4 pt-2 pb-3 space-y-2">
      <p className="text-xs font-semibold text-slate-600">Payment Method</p>

      <div className="grid grid-cols-2 gap-2">
        {options.map(({ value, label, Icon }) => (
          <button
            key={value}
            onClick={() => onChange(value)}
            className={`${buttonBase} ${method === value ? activeStyle : inactiveStyle}`}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

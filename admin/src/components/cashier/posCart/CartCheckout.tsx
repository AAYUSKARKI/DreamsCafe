import { motion } from "motion/react";
import { Banknote, QrCode } from "lucide-react";
import type { PaymentMethod } from "../../../types/cart";

interface Props {
  disabled: boolean;
  onCharge: (method: PaymentMethod) => void;
}

const button =
  "flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-2 py-3 font-bold disabled:cursor-not-allowed disabled:opacity-40";

// Choosing how they pay and starting payment are one tap
export default function CheckoutButton({ disabled, onCharge }: Props) {
  return (
    <div className="grid min-w-0 grid-cols-5 gap-2 overflow-hidden px-4 pb-4 pt-3">
      <motion.button
        type="button"
        whileTap={{ scale: 0.96 }}
        disabled={disabled}
        onClick={() => onCharge("CASH")}
        className={`${button} col-span-3 bg-[#8a6a3b] text-white`}
      >
        <span className="flex items-center gap-2 truncate text-lg">
          <Banknote size={20} className="shrink-0" />
          <span className="truncate">Cash</span>
        </span>
        <span className="text-[11px] font-medium opacity-70">F2</span>
      </motion.button>
      <motion.button
        type="button"
        whileTap={{ scale: 0.96 }}
        disabled={disabled}
        onClick={() => onCharge("QR")}
        className={`${button} col-span-2 bg-[#3b2a1c] text-white`}
      >
        <span className="flex items-center gap-2 truncate text-lg">
          <QrCode size={20} className="shrink-0" />
          <span className="truncate">QR</span>
        </span>
        <span className="text-[11px] font-medium opacity-70">F4</span>
      </motion.button>
    </div>
  );
}
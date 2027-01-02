import { motion } from "motion/react";
import { Check } from "lucide-react";
import type { Sale } from "./PaymentPanel";

// Fills the empty order after a sale. The next tap on the menu replaces it.
export default function LastSale({ sale }: { sale: Sale }) {
  return (
    <div role="status" className="flex h-full flex-col items-center justify-center gap-3 text-center">
      <motion.span
        initial={{ scale: 0, rotate: -40 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 16 }}
        className="flex size-16 items-center justify-center rounded-full bg-emerald-600 text-white"
      >
        <Check size={34} />
      </motion.span>
      <p className="font-serif text-xl font-bold">Paid{sale.number ? ` · Order #${sale.number}` : ""}</p>
      <p className="text-sm text-[#33261a]/60">
        NPR {sale.total.toFixed(2)} by {sale.method === "CASH" ? "cash" : "QR"}
      </p>
      {sale.change > 0 && (
        <motion.div initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15 }} className="w-full rounded-xl bg-[#3b2a1c] py-4 text-white">
          <p className="text-sm">Give back</p>
          <p className="text-4xl font-black tabular-nums">NPR {sale.change.toFixed(2)}</p>
        </motion.div>
      )}
      <p className="text-xs text-[#33261a]/50">Tap a dish for the next customer</p>
    </div>
  );
}
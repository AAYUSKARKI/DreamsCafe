import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { ArrowLeft, Delete, Loader } from "lucide-react";
import type { PaymentMethod } from "../../../types/cart";
import { handleError } from "../../../utils/errorHandler";

export interface Sale {
  total: number;
  change: number;
  method: PaymentMethod;
  number?: number;
}

interface Props {
  method: PaymentMethod;
  total: number;
  onBack: () => void;
  /** Throws if the order could not be created */
  onConfirm: () => Promise<unknown>;
  onPaid: (sale: Sale) => void;
}

const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "00", "0", "back"];

/** The notes a customer is likely to hand over */
function suggestions(total: number) {
  const rounded = [50, 100, 500, 1000].map((note) => Math.ceil(total / note) * note);
  return [...new Set(rounded)].filter((amount) => amount > total).slice(0, 3);
}

// Takes the place of the order list, so there is no popup to manage
export default function PaymentPanel({ method, total, onBack, onConfirm, onPaid }: Props) {
  const [received, setReceived] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const sending = useRef(false);
  const picked = useRef(false); // the next digit replaces a tapped amount

  const cash = method === "CASH";
  // Nothing typed means the customer paid the exact amount
  const change = Math.round(((received === "" ? total : Number(received)) - total) * 100) / 100;
  const short = cash && change < 0;

  const press = (key: string) => {
    if (sending.current) return;
    const replace = picked.current;
    picked.current = false;
    setProblem("");
    setReceived((value) => {
      if (key === "back") return value.slice(0, -1);
      return ((replace ? "" : value) + key).replace(/^0+/, "").slice(0, 7);
    });
  };

  const confirm = async () => {
    if (sending.current || short || total < 0) return;
    sending.current = true;
    setBusy(true);
    setProblem("");
    const sale = { total, change: cash ? change : 0, method };
    try {
      const result = (await onConfirm()) as any;
      onPaid({ ...sale, number: result?.shortId ?? result?.data?.shortId });
    } catch (error) {
      const status = (error as any)?.response?.status;
      const message = handleError("POS order creation", error);
      // Without a clear refusal the sale may already be saved
      setProblem(!status || status >= 500 ? `${message} Check Order History before charging again.` : message);
      sending.current = false;
      setBusy(false);
    }
  };

  // The real keyboard works the same as the keys on screen
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea, select")) return;
      if (/^\d$/.test(e.key) && cash) press(e.key);
      else if (e.key === "Backspace" && cash) press("back");
      else if (e.key === "Escape" && !sending.current) onBack();
      else if (e.key === "Enter" && !e.repeat) {
        // Stops a focused button from firing as well
        e.preventDefault();
        void confirm();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <motion.div
      data-pos-paying
      aria-label="Payment"
      role="group"
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      className="flex min-h-0 flex-1 flex-col"
    >
      <div className="flex items-center gap-3 border-b-2 border-dashed border-[#d9c7a3] px-4 py-3">
        <button type="button" onClick={onBack} disabled={busy} aria-label="Back to order" className="rounded-full border border-[#d9c7a3] p-2 disabled:opacity-40">
          <ArrowLeft size={16} />
        </button>
        <p className="font-serif text-lg font-bold">{cash ? "Cash payment" : "QR payment"}</p>
      </div>

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-3">
        <div className="text-center">
          <p className="text-xs uppercase tracking-widest text-[#33261a]/50">To pay</p>
          <p className="text-4xl font-black tabular-nums">NPR {total.toFixed(2)}</p>
        </div>

        {cash ? (
          <>
            <div className="flex gap-2">
              {[{ label: "Exact", value: "" }, ...suggestions(total).map((n) => ({ label: String(n), value: String(n) }))].map((s) => (
                <button
                  key={s.label}
                  type="button"
                  disabled={busy}
                  aria-pressed={received === s.value}
                  onClick={() => {
                    setProblem("");
                    picked.current = true;
                    setReceived(s.value);
                  }}
                  className={`flex-1 rounded-lg border py-2.5 text-sm font-bold ${received === s.value ? "border-[#3b2a1c] bg-[#3b2a1c] text-white" : "border-[#d9c7a3]"}`}
                >
                  {s.label}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {keys.map((key) => (
                <motion.button key={key} type="button" whileTap={{ scale: 0.92 }} disabled={busy} onClick={() => press(key)} aria-label={key === "back" ? "Delete" : key} className="flex h-12 items-center justify-center rounded-xl bg-white text-xl font-semibold shadow-sm">
                  {key === "back" ? <Delete size={20} /> : key}
                </motion.button>
              ))}
            </div>
            <div className="space-y-1 rounded-xl bg-[#f3e9d2] px-4 py-2">
              <p className="flex justify-between text-sm">
                <span>Received</span>
                <span className="tabular-nums">{received === "" ? "Exact amount" : `NPR ${received}`}</span>
              </p>
              <p aria-live="polite" className={`flex justify-between text-xl font-black ${short ? "text-rose-600" : "text-emerald-700"}`}>
                <span>{short ? "Still needed" : "Change"}</span>
                <span className="tabular-nums">NPR {Math.abs(change).toFixed(2)}</span>
              </p>
            </div>
          </>
        ) : (
          <p className="rounded-xl bg-[#f3e9d2] p-5 text-center">Check that the money has arrived, then confirm.</p>
        )}

        {problem && (
          <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
            {problem}
          </p>
        )}
      </div>

      <div className="px-4 pb-4">
        <button type="button" onClick={confirm} disabled={busy || short} className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 py-4 text-lg font-bold text-white disabled:opacity-50">
          {busy && <Loader size={18} className="animate-spin" />}
          {busy ? "Saving…" : cash ? "Complete sale" : "Payment received"}
        </button>
      </div>
    </motion.div>
  );
}
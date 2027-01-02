import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, Copy, Check, Store, Utensils } from "lucide-react";
import type { Order } from "../../../types/order";
import { formatTime } from "../../../utils";

interface Props {
  order: Order;
  index: number;
}

const statusStyles: Record<string, string> = {
  completed: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80",
  cancelled: "bg-rose-50 text-rose-700 ring-1 ring-rose-200/80",
};

const pretty = (value: string) => {
  const text = value.replace(/_/g, " ").toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
};

export default function OrderRow({ order, index }: Props) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const status = order.status.toLowerCase();
  const date = new Date(order.createdAt);
  const isToday = date.toDateString() === new Date().toDateString();
  const dayPrefix = isToday
    ? ""
    : `${date.toLocaleDateString("en-US", { month: "short", day: "numeric" })} · `;

  const summary = order.items.map((i) => `${i.qty}× ${i.name}`).join(" · ");
  const isCounter = String(order.source) === "POS";

  const copyTicket = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await navigator.clipboard?.writeText(`#${order.shortId}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  return (
    <motion.li
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay: Math.min(index * 0.03, 0.24) }}
      className="overflow-hidden rounded-2xl border border-[#e4d7bd] bg-white shadow-[0_1px_2px_rgba(59,42,28,0.04)] transition-colors hover:border-[#cbb792]"
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center gap-3 px-4 py-3 text-left"
      >
        <div className="flex w-16 shrink-0 items-center gap-1">
          <span className="font-mono text-sm font-bold text-[#3b2a1c]">
            #{order.shortId}
          </span>
          <span
            role="button"
            tabIndex={0}
            onClick={copyTicket}
            onKeyDown={(e) => e.key === "Enter" && copyTicket(e as unknown as React.MouseEvent)}
            title="Copy ticket ID"
            className="rounded p-0.5 text-[#33261a]/35 hover:bg-[#f3e9d2] hover:text-[#33261a]"
          >
            {copied ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-[#2b1f14]">{summary}</p>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[#33261a]/60">
            <span>{dayPrefix}{formatTime(date)}</span>
            <span className="inline-flex items-center gap-1">
              {isCounter ? <Store className="h-3 w-3" /> : <Utensils className="h-3 w-3" />}
              {isCounter ? "Counter" : pretty(String(order.source))}
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                statusStyles[status] ?? "bg-amber-50 text-amber-800 ring-1 ring-amber-200/80"
              }`}
            >
              {pretty(order.status)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <span
            className={`text-sm font-bold tabular-nums ${
              status === "cancelled" ? "text-[#33261a]/40 line-through" : "text-[#2b1f14]"
            }`}
          >
            NPR {order.total.toFixed(2)}
          </span>
          <ChevronDown
            className={`h-4 w-4 text-[#33261a]/50 transition-transform duration-200 ${
              open ? "rotate-180" : ""
            }`}
          />
        </div>
      </button>

      <AnimatePresence initial={false}>
  {open && (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="border-t border-[#efe5d1] bg-[#fdf8ec]/75 px-4 py-3 text-xs text-[#33261a]"
    >
      <ul className="space-y-1.5">
  {order.items.map((item, idx) => (
    <li
      key={`${item.name}-${idx}`}
      className="flex items-center justify-between gap-2"
    >
      <span className="flex flex-wrap items-center gap-1.5">
        <span className="font-semibold text-[#3b2a1c]">{item.qty}×</span>
        <span>{item.name}</span>
        {item.variantName && (
          <span className="rounded-md bg-[#efe5d1] px-1.5 py-0.5 text-[10px] font-medium text-[#3b2a1c]/80">
            {item.variantName}
          </span>
        )}
      </span>

      <span className="shrink-0 tabular-nums text-[#33261a]/75">
        NPR {(item.qty * item.price).toFixed(2)}
      </span>
    </li>
  ))}
</ul>

      <div className="mt-3 flex items-center justify-between border-t border-[#e4d7bd]/70 pt-2 text-[11px] text-[#33261a]/70">
        <span>
          Order #{order.shortId} · {dayPrefix}{formatTime(date)} ·{" "}
          {isCounter ? "Counter" : pretty(String(order.source))}
        </span>
        <span className="font-bold tabular-nums text-[#2b1f14]">
          Total: NPR {order.total.toFixed(2)}
        </span>
      </div>
    </motion.div>
  )}
</AnimatePresence>
    </motion.li>
  );
}
import { useEffect, useState, type ReactNode } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Order, OrderStatus } from "../../../types/api";
import { queryKeys } from "../../../lib/queryClient";
import { invalidateAndBroadcast } from "../../../lib/queryBroadcast";
import { handleError } from "../../../utils/errorHandler";
import { notifyOrder } from "../../../utils/notificationHandler";

// The admin list endpoint already sends the customer and the staff member
export type AdminOrder = Order & {
  user?: { name?: string | null; email?: string | null } | null;
  processedBy?: { name?: string | null } | null;
};

// Must match NEXT_STATUS in orderService.ts
export const NEXT_STEP: Partial<Record<OrderStatus, { status: OrderStatus; action: string }>> = {
  PENDING: { status: "CONFIRMED", action: "Accept order" },
  CONFIRMED: { status: "PREPARING", action: "Start cooking" },
  PREPARING: { status: "ON_THE_WAY", action: "Send out for delivery" },
  ON_THE_WAY: { status: "COMPLETED", action: "Mark delivered" },
};

export const STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING: "New",
  CONFIRMED: "Accepted",
  PREPARING: "Cooking",
  ON_THE_WAY: "On the way",
  COMPLETED: "Delivered",
  CANCELLED: "Cancelled",
};

export const STATUS_STYLE: Record<OrderStatus, string> = {
  PENDING: "bg-rose-100 text-rose-700",
  CONFIRMED: "bg-sky-100 text-sky-700",
  PREPARING: "bg-amber-100 text-amber-800",
  ON_THE_WAY: "bg-violet-100 text-violet-700",
  COMPLETED: "bg-emerald-100 text-emerald-700",
  CANCELLED: "bg-slate-100 text-slate-500",
};

export const isOpen = (status: OrderStatus) => status !== "COMPLETED" && status !== "CANCELLED";

export const money = (value: string | number) => `NPR ${Number(value).toFixed(2)}`;

export const customerName = (order: AdminOrder) => order.user?.name || "Unnamed customer";

export const orderTime = (value: string | Date) =>
  new Date(value).toLocaleString("en-US", {
    timeZone: "Asia/Kathmandu",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

export const minutesSince = (value: string | Date) =>
  Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 60_000));

// Payment, discount and refund calls share one refresh and error path
export function useOrderAction(onDone?: () => void) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (run: () => Promise<unknown>) => run(),
    onSuccess: () => onDone?.(),
    onError: (error) => notifyOrder.error(handleError("Order update", error)),
    // Refresh after errors too: someone else may have changed the order
    onSettled: () =>
      Promise.all([
        invalidateAndBroadcast(queryClient, queryKeys.orders.all),
        invalidateAndBroadcast(queryClient, queryKeys.orderStats.all),
        invalidateAndBroadcast(queryClient, queryKeys.reports.all),
      ]),
  });
}

// A second tap confirms, in place of a browser pop-up
export function ConfirmButton({
  children,
  confirmText,
  onConfirm,
  disabled,
  className = "",
}: {
  children: ReactNode;
  confirmText: string;
  onConfirm: () => void;
  disabled?: boolean;
  className?: string;
}) {
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!armed) return;
    const timer = window.setTimeout(() => setArmed(false), 3000);
    return () => window.clearTimeout(timer);
  }, [armed]);

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => {
        if (armed) onConfirm();
        setArmed(!armed);
      }}
      className={`rounded-xl border px-3 py-2 text-sm font-semibold transition disabled:opacity-50 ${
        armed ? "border-slate-900 bg-slate-900 text-white" : `border-slate-200 bg-white hover:bg-slate-50 ${className}`
      }`}
    >
      {armed ? confirmText : children}
    </button>
  );
}
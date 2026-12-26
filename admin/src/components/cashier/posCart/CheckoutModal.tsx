import { useState } from "react";
import { Loader } from "lucide-react";
import type { CartItem, PaymentMethod } from "../../../types/cart";
import { handleError } from "../../../utils/errorHandler";
import {
  notifyPayment,
  notifyWarning,
  updateToast,
} from "../../../utils/notificationHandler";

interface CheckoutModalProps {
  onClose: () => void;
  /** Called after the order is saved: clear the cart and close */
  onPaid: () => void;
  items: CartItem[];
  subTotal: number;
  discount: number;
  total: number;
  paymentMethod: PaymentMethod;
  /** Throws if the order could not be created */
  onConfirm: () => Promise<unknown>;
}

const quickAmounts = [100, 500, 1000, 2000];
const paymentLabels: Record<PaymentMethod, string> = { CASH: "Cash", QR: "QR" };

// Mounted only while open, so its state starts fresh every time
export default function CheckoutModal({
  onClose,
  onPaid,
  items,
  subTotal,
  discount,
  total,
  paymentMethod,
  onConfirm,
}: CheckoutModalProps) {
  const [receivedAmount, setReceivedAmount] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingError, setProcessingError] = useState<string | null>(null);

  const received = Number(receivedAmount || 0);
  const change = received - total;

  const handleConfirm = async () => {
    setProcessingError(null);

    if (paymentMethod === "CASH") {
      // A fully discounted order needs no cash
      if (total > 0 && !receivedAmount) {
        notifyWarning("Please enter received amount");
        return;
      }
      if (received < total) {
        notifyPayment.insufficientAmount();
        return;
      }
    }

    setIsProcessing(true);
    const toastId = notifyPayment.processing();

    try {
      await onConfirm();
      updateToast(toastId, {
        render: `Payment via ${paymentLabels[paymentMethod]} completed successfully!`,
        type: "success",
        isLoading: false,
        autoClose: 3000,
      });
      onPaid();
    } catch (error) {
      const errorMsg = handleError("POS order creation", error);
      setProcessingError(errorMsg);
      updateToast(toastId, {
        render: errorMsg,
        type: "error",
        isLoading: false,
        autoClose: 5000,
      });
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[92vh] overflow-hidden flex flex-col">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Checkout</h2>
            <p className="text-xs text-slate-500">Confirm payment.</p>
          </div>
          <div className="px-3 py-1 text-xs rounded-full bg-amber-50 text-amber-800">
            {paymentLabels[paymentMethod]}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-5">
          <div className="bg-slate-50 rounded-xl p-4">
            <h3 className="text-sm font-semibold text-slate-800 mb-3">Order Summary</h3>
            <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.key} className="flex justify-between text-sm">
                  <span className="text-slate-600">
                    {item.name}
                    {item.variantName ? ` (${item.variantName})` : ""} x{item.quantity}
                  </span>
                  <span className="text-slate-800 font-semibold">
                    NPR {(Number(item.price) * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
            <div className="border-t border-slate-200 pt-3 mt-3 space-y-1">
              {discount > 0 && (
                <>
                  <div className="flex justify-between text-sm text-slate-600">
                    <span>Subtotal</span>
                    <span>NPR {subTotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-slate-600">
                    <span>Discount</span>
                    <span>- NPR {discount.toFixed(2)}</span>
                  </div>
                </>
              )}
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-700">Total</span>
                <span className="text-lg font-semibold text-slate-900">
                  NPR {total.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {paymentMethod === "CASH" && (
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Received Amount
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={receivedAmount}
                  onChange={(e) => setReceivedAmount(e.target.value)}
                  disabled={isProcessing}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-200 disabled:bg-slate-50"
                  placeholder="0.00"
                />
              </div>

              <div className="grid grid-cols-4 gap-2">
                {quickAmounts.map((amount) => (
                  <button
                    key={amount}
                    onClick={() => setReceivedAmount(String(amount))}
                    disabled={isProcessing}
                    className="px-2 py-2 text-xs font-semibold rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-60"
                  >
                    NPR {amount}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between text-sm border border-slate-200 rounded-xl px-3 py-2">
                <span className="text-slate-500">Change</span>
                <span
                  className={`font-semibold ${change >= 0 ? "text-emerald-600" : "text-rose-600"}`}
                >
                  NPR {change.toFixed(2)}
                </span>
              </div>
            </div>
          )}

          {processingError && (
            <div className="bg-rose-50 border border-rose-200 rounded-xl p-3">
              <p className="text-sm font-semibold text-rose-800 mb-1">Payment Error</p>
              <p className="text-sm text-rose-700">{processingError}</p>
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex gap-3">
          <button
            onClick={onClose}
            disabled={isProcessing}
            className="flex-1 border border-slate-200 rounded-xl py-2 text-sm font-semibold text-slate-600 hover:bg-white disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={isProcessing}
            className="flex-1 bg-amber-900 hover:bg-amber-800 text-white rounded-xl py-2 text-sm font-semibold disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {isProcessing && <Loader size={16} className="animate-spin" />}
            {isProcessing ? "Processing..." : "Confirm Payment"}
          </button>
        </div>
      </div>
    </div>
  );
}
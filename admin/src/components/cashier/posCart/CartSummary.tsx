import { useState } from "react";

interface Props {
  totalQty: number;
  totalItems: number;
  subTotal: number;
  discountInput: string;
  onDiscountChange: (value: string) => void;
  total: number;
}

const chip = "rounded-full border border-[#d9c7a3] px-3 py-1 text-xs font-semibold hover:bg-[#f3e9d2]";

export default function CartSummary({ subTotal, discountInput, onDiscountChange, total }: Props) {
  const [editing, setEditing] = useState(false);
  if (subTotal === 0) return null;

  const showDiscount = editing || discountInput !== "";
  const tooMuch = Number(discountInput) > subTotal;

  return (
    <div className="space-y-2 border-t-2 border-dashed border-[#d9c7a3] px-4 pt-3">
      <div className="flex justify-between text-sm">
        <span>Subtotal</span>
        <span className="tabular-nums">NPR {subTotal.toFixed(2)}</span>
      </div>

      {showDiscount ? (
        <div className="flex flex-wrap items-center gap-1.5">
          {[5, 10].map((percent) => (
            <button key={percent} type="button" className={chip} onClick={() => onDiscountChange(((subTotal * percent) / 100).toFixed(2))}>
              {percent}%
            </button>
          ))}
          <button
            type="button"
            className={chip}
            onClick={() => {
              onDiscountChange("");
              setEditing(false);
            }}
          >
            None
          </button>
          <input
            type="number"
            min="0"
            max={subTotal}
            value={discountInput}
            onChange={(e) => onDiscountChange(e.target.value)}
            placeholder="NPR off"
            aria-label="Discount in NPR"
            className="ml-auto w-24 rounded-lg border border-[#d9c7a3] bg-white px-2 py-1 text-right text-sm"
          />
          {tooMuch && (
            <p role="alert" className="w-full text-right text-xs text-rose-600">
              Discount is limited to the subtotal.
            </p>
          )}
        </div>
      ) : (
        <button type="button" onClick={() => setEditing(true)} className="text-xs font-semibold text-[#8a6a3b] underline">
          + Add discount
        </button>
      )}

      <div className="flex items-baseline justify-between">
        <span className="font-serif text-lg font-bold">Total</span>
        <span className="text-2xl font-black tabular-nums">NPR {total.toFixed(2)}</span>
      </div>
    </div>
  );
}
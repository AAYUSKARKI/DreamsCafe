interface Props {
  totalQty: number;
  totalItems: number;
  subTotal: number;
  discountInput: string;
  onDiscountChange: (value: string) => void;
  total: number;
}

export default function CartSummary({
  totalQty,
  totalItems,
  subTotal,
  discountInput,
  onDiscountChange,
  total,
}: Props) {
  return (
    <div className="px-4 pb-2 space-y-1">
      <div className="flex justify-between text-xs">
        <span className="font-semibold">Total Items</span>
        <span>{totalItems} (items)</span>
      </div>

      <div className="flex justify-between text-xs">
        <span className="font-semibold">Total Qty</span>
        <span>{totalQty} (qty)</span>
      </div>

      <div className="flex justify-between text-xs">
        <span className="font-semibold">Subtotal</span>
        <span>NPR {subTotal.toFixed(2)}</span>
      </div>

      <label className="flex justify-between items-center text-xs">
        <span className="font-semibold">Discount (NPR)</span>
        <input
          type="number"
          min="0"
          max={subTotal}
          step="0.01"
          value={discountInput}
          onChange={(e) => onDiscountChange(e.target.value)}
          placeholder="0"
          className="w-24 text-right border border-slate-200 rounded-lg px-2 py-1"
        />
      </label>

      <div className="flex justify-between pt-2 border-t">
        <span className="font-bold">Total</span>
        <span className="text-orange-400 font-bold">NPR {total.toFixed(2)}</span>
      </div>
    </div>
  );
}
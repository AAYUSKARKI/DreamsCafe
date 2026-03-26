interface Props {
  totalQty: number;
  totalItems: number;
  total: number;
}

export default function CartSummary({
  totalQty,
  totalItems,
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

      <div className="flex justify-between pt-2 border-t">
        <span className="font-bold">Total</span>
        <span className="text-orange-400 font-bold">NPR {total.toFixed(2)}</span>
      </div>
    </div>
  );
}

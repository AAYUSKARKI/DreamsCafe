import { ShoppingBag } from "lucide-react";


interface Props {
  clearall: () => void;
}

export default function CartHeader({ clearall}: Props) {
  

  return (
    <div className="px-5 pt-6 pb-4 border-b border-white/6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-amber-900 flex items-center justify-center">
            <ShoppingBag size={15} className="text-white" />
          </div>

          <div>
            <p className="text-[12px] font-semibold uppercase">Current Order</p>
          </div>
            
        </div>

        <div  className="text-right ">
          <button onClick={clearall} className="text-[12px] bg-slate-100 p-2 rounded-2xl">Clear All</button>
        </div>
      </div>
      <div>
      </div>
    </div>
  );
}

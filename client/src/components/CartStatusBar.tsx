import { Link } from 'react-router-dom';
import { ShoppingBasket, ArrowRight, X } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function CartStatusBar() {
  const { itemCount, subtotal, clearCart } = useCart();
  
  const formattedTotal = `Rs ${subtotal.toFixed(2)}`;

  if (itemCount === 0) {
    return null;
  }

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-lg z-50">
      <div className="bg-slate-900 dark:bg-slate-800 text-white rounded-2xl p-4 shadow-2xl flex items-center justify-between border border-white/10">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="size-12 bg-primary rounded-xl flex items-center justify-center text-background-dark">
              <ShoppingBasket className="w-6 h-6" />
            </div>
            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold h-5 w-5 rounded-full flex items-center justify-center border-2 border-slate-900">
              {itemCount}
            </span>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400">Total Balance</p>
            <p className="text-lg font-bold text-white">{formattedTotal}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={clearCart}
            className="p-2 text-slate-400 hover:text-red-500 transition-colors"
            title="Clear cart"
          >
            <X className="w-5 h-5" />
          </button>
          <Link to="/checkout" className="bg-primary text-background-dark px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-primary/90 transition-all active:scale-95">
            Checkout
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ShoppingBasket, ArrowRight, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useCart } from '../context/CartContext';

export default function CartStatusBar() {
  const { itemCount, subtotal, clearCart } = useCart();
  const [confirming, setConfirming] = useState(false);

  // The "tap again to clear" state expires on its own
  useEffect(() => {
    if (!confirming) return;
    const timer = window.setTimeout(() => setConfirming(false), 3000);
    return () => window.clearTimeout(timer);
  }, [confirming]);

  const handleClear = () => {
    if (confirming) clearCart();
    setConfirming(!confirming);
  };

  return (
    <AnimatePresence>
      {itemCount > 0 && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 320, damping: 30 }}
          className="fixed inset-x-4 bottom-6 z-50 mx-auto max-w-lg"
        >
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#8a6a3b]/30 bg-[#fdf8ec] p-3 text-[#33261a] shadow-2xl dark:bg-slate-800 dark:text-white">
            <div className="flex items-center gap-3">
              {/* The key restarts the bounce whenever the count changes */}
              <motion.div
                key={itemCount}
                initial={{ scale: 1.25 }}
                animate={{ scale: 1 }}
                className="relative flex size-12 items-center justify-center rounded-xl bg-[#8a6a3b] text-white"
              >
                <ShoppingBasket className="size-6" />
                <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                  {itemCount}
                </span>
              </motion.div>
              <div>
                <p className="text-xs font-medium opacity-60">Your order</p>
                <p className="whitespace-nowrap text-lg font-bold tabular-nums">Rs {subtotal.toFixed(2)}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleClear}
                aria-label={confirming ? 'Confirm clearing the order' : 'Clear order'}
                className={`flex items-center gap-1 rounded-lg p-2 text-xs font-bold transition-colors ${
                  confirming ? 'bg-red-600 text-white' : 'text-slate-400 hover:text-red-500'
                }`}
              >
                <Trash2 className="size-4" />
                {confirming && 'Clear?'}
              </button>
              <Link
                to="/checkout"
                className="flex items-center gap-2 rounded-xl bg-[#8a6a3b] px-5 py-2.5 font-bold text-white transition-transform active:scale-95"
              >
                Checkout
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
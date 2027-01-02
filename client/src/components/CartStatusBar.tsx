import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, ShoppingBasket, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function CartStatusBar() {
  const { itemCount, subtotal, clearCart } = useCart();
  const reduceMotion = useReducedMotion();
  const [confirming, setConfirming] = useState(false);
  const [drop, setDrop] = useState<{ id: number; x: number; y: number } | null>(null);
  const tap = useRef({ x: 0, y: 0 });
  const previous = useRef(itemCount);

  // Remember where the last tap landed, so the dot can fly from there
  useEffect(() => {
    const remember = (e: PointerEvent) => (tap.current = { x: e.clientX, y: e.clientY });
    window.addEventListener('pointerdown', remember, true);
    return () => window.removeEventListener('pointerdown', remember, true);
  }, []);

  useEffect(() => {
    if (itemCount > previous.current && tap.current.y) setDrop({ id: Date.now(), ...tap.current });
    previous.current = itemCount;
  }, [itemCount]);

  useEffect(() => {
    if (!confirming) return;
    const timer = window.setTimeout(() => setConfirming(false), 3000);
    return () => window.clearTimeout(timer);
  }, [confirming]);

  const handleClear = () => {
    if (confirming) clearCart();
    setConfirming(!confirming);
  };

  const basketX = window.innerWidth / 2 - Math.min(window.innerWidth - 32, 512) / 2 + 36;

  return (
    <>
      {drop && !reduceMotion && (
        <motion.span
          key={drop.id}
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 z-60 -ml-2.5 -mt-2.5 size-5 rounded-full bg-[#FE9179] shadow-lg"
          initial={{ x: drop.x, y: drop.y, scale: 1.4 }}
          animate={{ x: basketX, y: [drop.y, drop.y - 120, window.innerHeight - 60], scale: 0.6 }}
          transition={{ duration: 0.65, ease: 'easeInOut' }}
          onAnimationComplete={() => setDrop(null)}
        />
      )}
      <AnimatePresence>
        {itemCount > 0 && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
            className="fixed inset-x-4 bottom-6 z-50 mx-auto max-w-lg"
          >
            <div className="flex items-center justify-between gap-3 rounded-full border border-[#72B0AB]/40 bg-[#053229]/95 p-2 text-[#FFEDD1] shadow-2xl backdrop-blur-xl">
              <div className="flex items-center gap-3">
                <motion.div
                  key={itemCount}
                  initial={{ scale: 1.25 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.5, type: 'spring' }}
                  className="relative flex size-12 items-center justify-center rounded-full bg-[#BCDDDC] text-[#053229]"
                >
                  <ShoppingBasket className="size-6" />
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FE9179] px-1 text-[11px] font-bold">
                    {itemCount}
                  </span>
                </motion.div>
                <div aria-live="polite">
                  <p className="text-xs opacity-70">Your order</p>
                  <p className="whitespace-nowrap text-lg font-bold tabular-nums">Rs {subtotal.toFixed(2)}</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleClear}
                  aria-label={confirming ? 'Confirm clearing the order' : 'Clear order'}
                  className={`flex items-center gap-1 rounded-full p-3 text-xs font-bold transition-colors ${
                    confirming ? 'bg-red-600 text-white' : 'text-[#BCDDDC] hover:text-[#FDC1B4]'
                  }`}
                >
                  <Trash2 className="size-4" />
                  {confirming && 'Clear?'}
                </button>
                <Link
                  to="/checkout"
                  className="flex items-center gap-2 rounded-full bg-[#FE9179] px-5 py-3 font-bold text-[#053229] transition hover:bg-[#FDC1B4] active:scale-95"
                >
                  Checkout
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
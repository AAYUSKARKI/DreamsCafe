import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MotionConfig, motion } from 'motion/react';
import { ArrowRight, ChevronRight, Loader2, RotateCcw, ShoppingBag, WifiOff } from 'lucide-react';
import { Header, CartStatusBar } from '../components';
import { SeoHead } from '../components/SeoHead';
import { useMyOrders, useMenuItems, useIsAuthenticated } from '../hooks';
import { useCart } from '../context/CartContext';
import { STATUS, STEPS, isActive } from '../lib/orderStatus';
import { toNumber } from '../lib';
import type { MenuItem, OrderItem, OrderStatus } from '../types';

const formatDate = (value: string) =>
  new Date(value).toLocaleString('en-US', {
    timeZone: 'Asia/Kathmandu',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

const summary = (items: OrderItem[]) =>
  items.map((i) => `${i.quantity} × ${i.itemName}${i.variantName ? ` (${i.variantName})` : ''}`).join(', ');

function Thumbs({ items }: { items: OrderItem[] }) {
  const images = items.flatMap((i) => i.menuItem?.image || []).slice(0, 3);
  if (!images.length) return null;
  return (
    <div className="flex shrink-0 -space-x-4">
      {images.map((src, i) => (
        <img key={i} src={src} alt="" loading="lazy" className="size-12 rounded-full border-2 border-[#fdf8ec] object-cover dark:border-[#241c15]" />
      ))}
    </div>
  );
}

const card = 'rounded-2xl border border-[#8a6a3b]/20 bg-[#fdf8ec] p-4 dark:bg-[#241c15]';
const button = 'inline-flex items-center justify-center gap-2 rounded-full bg-[#8a6a3b] px-6 py-3 font-bold text-white';

export default function Orders() {
  const navigate = useNavigate();
  const isAuthenticated = useIsAuthenticated();
  const { data: orders = [], isLoading, error, refetch } = useMyOrders();
  const { data: menu = [], isLoading: menuLoading } = useMenuItems({ isAvailable: true });
  const { addToCart } = useCart();
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { replace: true, state: { from: '/orders' } });
    }
  }, [isAuthenticated, navigate]);

  // Keep live orders up to date while the page is open
  const hasActive = orders.some((o) => isActive(o.status as OrderStatus));
  useEffect(() => {
    if (!hasActive) return;
    const timer = window.setInterval(() => refetch(), 20000);
    return () => window.clearInterval(timer);
  }, [hasActive, refetch]);

  const reorder = (items: OrderItem[]) => {
    const found = items.flatMap((line) => {
      const item = menu.find((m: MenuItem) => m.id === line.menuItemId);
      if (!item) return [];
      const variant = item.variants?.find((v) => v.isAvailable && v.name === line.variantName);
      // Skip a size that has gone, rather than swapping in another one
      if (line.variantName ? !variant : item.variants?.length) return [];
      return [{ item, variant, quantity: line.quantity }];
    });

    if (!found.length) {
      setNotice('None of those dishes are available right now. Have a look at the menu.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    found.forEach(({ item, quantity, variant }) => addToCart(item, quantity, variant));
    const missing = items.length - found.length;
    if (missing) {
      setNotice(`${missing} dish${missing > 1 ? 'es are' : ' is'} unavailable. The rest are in your order.`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      navigate('/checkout');
    }
  };

  const active = orders.filter((o) => isActive(o.status as OrderStatus));
  const past = orders.filter((o) => !isActive(o.status as OrderStatus));

  return (
    <MotionConfig reducedMotion="user">
      <SeoHead title="My Orders — Dreams Cafe" description="View and track your Dreams Cafe orders." canonicalPath="/orders" noindex />
      <div className="min-h-screen bg-[#e9dfcc] font-display text-[#33261a] dark:bg-background-dark dark:text-slate-100">
        <Header variant="menu" />

        <main className="mx-auto max-w-2xl px-3 pb-32 pt-6">
          <h1 className="font-serif text-3xl font-bold">My orders</h1>

          {notice && (
            <p role="status" className="mt-4 rounded-xl border border-amber-600 bg-amber-50 p-3 text-sm font-medium text-amber-900 dark:bg-amber-950 dark:text-amber-200">
              {notice}
            </p>
          )}

          {!isAuthenticated || isLoading ? (
            <div role="status" aria-label="Loading your orders" className="mt-6 space-y-4">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-28 animate-pulse rounded-2xl bg-[#fdf8ec] dark:bg-[#241c15]" />
              ))}
            </div>
          ) : error && !orders.length ? (
            <div role="alert" className={`${card} mt-6 py-10 text-center`}>
              <WifiOff className="mx-auto size-8 text-[#8a6a3b]" />
              <p className="my-3 font-bold">We couldn’t load your orders.</p>
              <button type="button" onClick={() => refetch()} className={button}>
                <RotateCcw className="size-4" /> Try again
              </button>
            </div>
          ) : !orders.length ? (
            <div className={`${card} mt-6 py-12 text-center`}>
              <ShoppingBag className="mx-auto size-10 text-[#8a6a3b]" />
              <p className="mt-3 font-serif text-xl font-bold">Your first order is waiting</p>
              <p className="mb-5 mt-1 text-sm opacity-70">Delivered inside Biratchowk.</p>
              <Link to="/menu" className={button}>
                Open the menu <ArrowRight className="size-4" />
              </Link>
            </div>
          ) : (
            <>
              {active.map((order) => {
                const status = order.status as OrderStatus;
                const { headline, Icon } = STATUS[status];
                const done = STEPS.indexOf(status) + 1;
                return (
                  <motion.div key={order.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-5">
                    <Link to={`/track/${order.id}`} className="block rounded-2xl border-2 border-[#8a6a3b] bg-[#fdf8ec] p-5 shadow-xl transition-transform active:scale-[0.98] dark:bg-[#3b2a1c] dark:text-[#f6ecd9]">
                      <div className="flex items-center gap-4">
                        <motion.span
                          animate={{ scale: [1, 1.12, 1] }}
                          transition={{ repeat: Infinity, duration: 1.8 }}
                          className="flex size-14 shrink-0 items-center justify-center rounded-full bg-[#8a6a3b] text-white"
                        >
                          <Icon className="size-7" />
                        </motion.span>
                        <div className="min-w-0 flex-1">
                          <p className="font-serif text-xl font-bold">{headline}</p>
                          <p className="truncate text-sm opacity-70">{summary(order.items)}</p>
                        </div>
                        <ChevronRight className="size-5 shrink-0" />
                      </div>
                      <div className="mt-4 flex gap-1.5" aria-label={`Step ${done} of ${STEPS.length}`}>
                        {STEPS.map((step, i) => (
                          <span key={step} className={`h-1.5 flex-1 rounded-full ${i < done ? 'bg-[#8a6a3b] dark:bg-[#f3cd86]' : 'bg-[#8a6a3b]/20'}`} />
                        ))}
                      </div>
                      <p className="mt-2 text-sm font-semibold">
                        #{order.shortId} · Rs {toNumber(order.grandTotal).toFixed(2)} · Track order
                      </p>
                    </Link>
                  </motion.div>
                );
              })}

              {past.length > 0 && <h2 className="mt-8 font-serif text-xl font-bold">Past orders</h2>}
              <ul className="mt-3 space-y-3">
                {past.map((order, index) => (
                  <motion.li
                    key={order.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(index, 6) * 0.06 }}
                    className={card}
                  >
                    <Link to={`/track/${order.id}`} className="block">
                      <div className="flex justify-between gap-3 text-sm">
                        <span className={order.status === 'CANCELLED' ? 'font-semibold text-red-700 dark:text-red-400' : 'font-semibold text-green-700 dark:text-green-400'}>
                          {STATUS[order.status as OrderStatus].label}
                        </span>
                        <span className="opacity-60">
                          #{order.shortId} · {formatDate(order.createdAt)}
                        </span>
                      </div>
                      <div className="mt-3 flex items-center gap-3">
                        <Thumbs items={order.items} />
                        <p className="line-clamp-2 min-w-0 font-serif text-lg leading-snug">{summary(order.items)}</p>
                      </div>
                    </Link>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="font-bold">Rs {toNumber(order.grandTotal).toFixed(2)}</span>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.94 }}
                        disabled={menuLoading}
                        onClick={() => reorder(order.items)}
                        className="flex items-center gap-2 rounded-full border border-[#8a6a3b] px-4 py-2 text-sm font-bold disabled:opacity-40"
                      >
                        {menuLoading ? <Loader2 className="size-4 animate-spin" /> : <RotateCcw className="size-4" />}
                        Order again
                      </motion.button>
                    </div>
                  </motion.li>
                ))}
              </ul>
            </>
          )}
        </main>
        <CartStatusBar />
      </div>
    </MotionConfig>
  );
}
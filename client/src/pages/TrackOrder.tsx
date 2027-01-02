import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { ArrowLeft, Check, Loader2, MapPin, Phone, RotateCcw, WifiOff } from 'lucide-react';
import { useTrackOrder, useCancelOrder } from '../hooks';
import { SeoHead } from '../components/SeoHead';
import { STATUS, STEPS, isActive } from '../lib/orderStatus';
import { toNumber } from '../lib';
import type { OrderItem, OrderStatus } from '../types';

const CAFE_PHONE = '9707201255';
const REASONS = ['Ordered by mistake', 'Want to change items', 'Taking too long'];

const time = (date: Date) =>
  date.toLocaleTimeString('en-US', { timeZone: 'Asia/Kathmandu', hour: 'numeric', minute: '2-digit' });

const page = 'min-h-screen bg-[#FFEDD1] font-display text-[#053229] dark:bg-[#031F19] dark:text-[#FFFAF2]';
const card = 'rounded-2xl border border-[#355E58]/20 bg-[#FFFAF2] p-5 dark:bg-[#241c15]';
const button = 'inline-flex items-center justify-center gap-2 rounded-full bg-[#355E58] px-6 py-3 font-bold text-white disabled:opacity-60';

function Celebration() {
  return (
    <div aria-hidden className="pointer-events-none absolute left-1/2 top-16">
      {Array.from({ length: 14 }, (_, i) => {
        const angle = (i / 14) * Math.PI * 2;
        return (
          <motion.span
            key={i}
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{ x: Math.cos(angle) * 130, y: Math.sin(angle) * 100, opacity: 0, scale: 0.4 }}
            transition={{ duration: 1.1, delay: 0.2, ease: 'easeOut' }}
            className={`absolute size-2.5 rounded-full ${i % 2 ? 'bg-[#355E58]' : 'bg-amber-500'}`}
          />
        );
      })}
    </div>
  );
}

function CancelSheet({ id, paidByQr, onClose }: { id: string; paidByQr: boolean; onClose: () => void }) {
  const cancelOrder = useCancelOrder();
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (reason.trim().length < 3) {
      setError('Choose a reason above, or type a few words.');
      return;
    }
    setError('');
    cancelOrder.mutate(
      { id, reason: reason.trim() },
      {
        onSuccess: onClose,
        onError: (failure: unknown) => {
          const message = (failure as { response?: { data?: { message?: string } } }).response?.data?.message;
          setError(message || `We couldn’t cancel the order. Please call ${CAFE_PHONE}.`);
        },
      },
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center"
      onClick={onClose}
    >
      <motion.form
        role="dialog"
        aria-modal="true"
        aria-labelledby="cancel-title"
        initial={{ y: 80 }}
        animate={{ y: 0 }}
        exit={{ y: 80 }}
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-t-3xl bg-[#FFFAF2] p-5 dark:bg-[#241c15] sm:rounded-3xl"
      >
        <h2 id="cancel-title" className="font-serif text-2xl font-bold">Cancel this order?</h2>
        {paidByQr && (
          <p className="mt-2 text-sm font-bold">Already paid by QR? Call {CAFE_PHONE} about your refund.</p>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          {REASONS.map((r) => (
            <button
              type="button"
              key={r}
              aria-pressed={reason === r}
              onClick={() => {
                setReason(r);
                setError('');
              }}
              className={`rounded-full border border-[#355E58]/50 px-4 py-2 text-sm font-semibold ${reason === r ? 'bg-[#355E58] text-white' : ''}`}
            >
              {r}
            </button>
          ))}
        </div>
        <textarea
          autoFocus
          aria-label="Reason for cancelling"
          rows={2}
          maxLength={300}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Or tell us why…"
          className="mt-3 w-full resize-none rounded-xl border-2 border-[#355E58]/25 bg-[#FFFAF2] p-3 outline-none focus:border-[#355E58] dark:bg-[#1b1510]"
        />
        {error && (
          <p role="alert" className="mt-2 text-sm font-medium text-red-700 dark:text-red-400">{error}</p>
        )}
        <div className="mt-4 grid grid-cols-2 gap-3">
          <button type="button" onClick={onClose} className={button}>Keep order</button>
          <button
            type="submit"
            disabled={cancelOrder.isPending}
            className="flex items-center justify-center gap-2 rounded-full border-2 border-red-700 font-bold text-red-700 disabled:opacity-60 dark:text-red-400"
          >
            {cancelOrder.isPending && <Loader2 className="size-4 animate-spin" />}
            Cancel order
          </button>
        </div>
      </motion.form>
    </motion.div>
  );
}

export default function TrackOrder() {
  const { id = '' } = useParams<{ id: string }>();
  const location = useLocation();
  const isNewOrder =
    location.state?.from === '/checkout' || new URLSearchParams(location.search).get('new') === 'true';

  const { data: order, isLoading, error, refetch } = useTrackOrder(id);
  const [cancelling, setCancelling] = useState(false);
  const status = order?.status as OrderStatus | undefined;
  const live = status ? isActive(status) : false;

  // Follow the order while it is still moving
  useEffect(() => {
    if (!live) return;
    const timer = window.setInterval(() => refetch(), 15000);
    return () => window.clearInterval(timer);
  }, [live, refetch]);

  const seo = (
    <SeoHead
      title={`Track Order #${order?.shortId ?? ''} — Dreams Cafe`}
      description="Live order status and delivery tracking for Dreams Cafe."
      canonicalPath={id ? `/track/${id}` : '/track'}
      noindex
    />
  );

  // Outline of the page while it loads, so nothing jumps when the order arrives
  if (isLoading) {
    return (
      <div className={page}>
        {seo}
        <div role="status" aria-label="Finding your order" className="mx-auto max-w-2xl animate-pulse space-y-4 px-3 pt-20">
          {['h-64', 'h-72', 'h-40'].map((height) => (
            <div key={height} className={`${card} ${height}`} />
          ))}
        </div>
      </div>
    );
  }

  if (!order || !status) {
    const notFound = (error as { response?: { status?: number } } | null)?.response?.status === 404;
    return (
      <div className={`${page} flex flex-col items-center justify-center gap-4 px-4 text-center`}>
        {seo}
        <WifiOff className="size-10 text-[#355E58]" />
        <h1 className="font-serif text-2xl font-bold">{notFound ? 'Order not found' : 'We couldn’t load your order'}</h1>
        {!notFound && (
          <button type="button" onClick={() => refetch()} className={button}>
            <RotateCcw className="size-4" /> Try again
          </button>
        )}
        <Link to="/orders" className="font-semibold underline">My orders</Link>
      </div>
    );
  }

  const { headline, message, Icon } = STATUS[status];
  const current = STEPS.indexOf(status);
  const eta = new Date(new Date(order.createdAt).getTime() + 45 * 60000);
  const paidByQr = (order as { paymentMethod?: string }).paymentMethod === 'QR';

  return (
    <MotionConfig reducedMotion="user">
      <div className={page}>
        {seo}
        <header className="mx-auto flex max-w-2xl items-center justify-between px-3 py-4">
          <Link to="/orders" aria-label="Back to my orders" className="flex size-10 items-center justify-center rounded-full bg-[#FFFAF2] dark:bg-[#241c15]">
            <ArrowLeft className="size-5" />
          </Link>
          <span className="font-serif font-bold">Order #{order.shortId}</span>
          <a href={`tel:+977${CAFE_PHONE}`} aria-label="Call the cafe" className="flex size-10 items-center justify-center rounded-full bg-[#355E58] text-white">
            <Phone className="size-5" />
          </a>
        </header>

        <main className="mx-auto max-w-2xl space-y-4 px-3 pb-10">
          {error ? (
            <p role="status" className="rounded-xl border border-amber-600 bg-amber-50 p-3 text-sm font-medium text-amber-900 dark:bg-amber-950 dark:text-amber-200">
              Can’t refresh right now. This may be out of date.
            </p>
          ) : null}

          <section className={`${card} relative overflow-hidden text-center`}>
            {isNewOrder && status === 'PENDING' && <Celebration />}
            <AnimatePresence mode="wait">
              <motion.div
                key={status}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
              >
                <div className="relative mx-auto flex size-24 items-center justify-center">
                  {live && (
                    <motion.span
                      animate={{ scale: [1, 1.5], opacity: [0.35, 0] }}
                      transition={{ repeat: Infinity, duration: 1.8 }}
                      className="absolute inset-0 rounded-full bg-[#355E58]"
                    />
                  )}
                  <span className={`relative flex size-24 items-center justify-center rounded-full text-white ${status === 'CANCELLED' ? 'bg-red-700' : 'bg-[#355E58]'}`}>
                    <motion.span
                      animate={status === 'ON_THE_WAY' ? { x: [-6, 6, -6] } : status === 'PREPARING' ? { rotate: [-8, 8, -8] } : {}}
                      transition={{ repeat: Infinity, duration: 1.4 }}
                    >
                      <Icon className="size-11" />
                    </motion.span>
                  </span>
                </div>
                <div aria-live="polite">
                  <h1 className="mt-4 font-serif text-3xl font-bold">{headline}</h1>
                  <p className="mt-1 opacity-75">{message}</p>
                </div>
              </motion.div>
            </AnimatePresence>
            {live && (
              <p className="mt-3 text-sm font-semibold">
                {Date.now() < eta.getTime()
                  ? `Expected around ${time(eta)}`
                  : 'Taking longer than usual. Call us for an update.'}
              </p>
            )}
          </section>

          {status !== 'CANCELLED' && (
            <ol className={card}>
              {STEPS.map((step, i) => {
                const done = i < current || status === 'COMPLETED';
                const now = i === current && live;
                return (
                  <li key={step} aria-current={now ? 'step' : undefined} className="relative flex items-center gap-4 pb-6 last:pb-0">
                    {i < STEPS.length - 1 && (
                      <span className="absolute left-4 top-8 h-[calc(100%-2rem)] w-0.5 -translate-x-1/2 bg-[#355E58]/20">
                        <motion.span
                          className="block w-full bg-[#355E58]"
                          initial={{ height: 0 }}
                          animate={{ height: i < current ? '100%' : '0%' }}
                          transition={{ duration: 0.5, delay: i * 0.2 }}
                        />
                      </span>
                    )}
                    <span className={`flex size-8 shrink-0 items-center justify-center rounded-full border-2 ${
                      done || now ? 'border-[#355E58] bg-[#355E58] text-white' : 'border-[#355E58]/30'
                    }`}>
                      {done ? <Check className="size-4" /> : now ? <span className="size-2 rounded-full bg-[#FFFAF2]" /> : null}
                    </span>
                    <span className={done || now ? 'font-bold' : 'opacity-50'}>{STATUS[step].label}</span>
                  </li>
                );
              })}
            </ol>
          )}

          <section className={card}>
            <h2 className="mb-2 font-serif text-xl font-bold">Your food</h2>
            <ul>
              {order.items.map((item: OrderItem, i: number) => (
                <li key={item.id ?? i} className="flex justify-between gap-3 border-b border-dashed border-[#355E58]/25 py-2">
                  <span>
                    {item.quantity} × {item.itemName || item.menuItem?.name}
                    {item.variantName ? ` (${item.variantName})` : ''}
                  </span>
                  <span className="whitespace-nowrap font-semibold">Rs {(toNumber(item.price) * item.quantity).toFixed(2)}</span>
                </li>
              ))}
            </ul>
            <p className="flex justify-between pt-3 text-lg font-bold">
              <span>Total</span>
              <span>Rs {toNumber(order.grandTotal).toFixed(2)}</span>
            </p>
            <p className="mt-3 flex items-start gap-2 text-sm opacity-75">
              <MapPin className="mt-0.5 size-4 shrink-0" />
              <span>
                {order.address}
                {order.phone && <span className="block">{order.phone}</span>}
              </span>
            </p>
          </section>

          <Link to="/menu" className={`${button} w-full`}>Order more food</Link>
          {status === 'PENDING' && (
            <button type="button" onClick={() => setCancelling(true)} className="w-full py-2 text-sm font-semibold text-red-700 underline dark:text-red-400">
              Cancel order
            </button>
          )}
        </main>

        <AnimatePresence>
          {cancelling && status === 'PENDING' && (
            <CancelSheet id={id} paidByQr={paidByQr} onClose={() => setCancelling(false)} />
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
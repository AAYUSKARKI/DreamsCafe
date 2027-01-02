import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion, useAnimationControls } from 'motion/react';
import {
  AlertCircle, Banknote, Check, Loader2, MapPin, Minus, Plus, QrCode, Trash2, WifiOff,
} from 'lucide-react';
import { Header } from '../components';
import { SeoHead } from '../components/SeoHead';
import { useCreateOrder, useIsAuthenticated } from '../hooks';
import { useCart } from '../context/CartContext';
import type { PaymentMethod } from '../types';
import { toNumber } from '../lib';

const CAFE_PHONE = '9707201255';
const DRAFT_KEY = 'checkout-draft';
const MAX_QUANTITY = 50; // same limit as the server

type Field = 'phone' | 'address' | 'area';
const FIELDS: Field[] = ['phone', 'address', 'area'];

interface Problem {
  title: string;
  detail: string;
  showMenu?: boolean;
  unsure?: boolean; // the order may or may not have reached the cafe
}

const cleanPhone = (value: string) => value.replace(/[\s\-()]/g, '');

function validate(phone: string, address: string, inArea: boolean): Partial<Record<Field, string>> {
  const digits = cleanPhone(phone).replace(/^\+?977(?=9)/, '');
  const errors: Partial<Record<Field, string>> = {};

  if (!digits) errors.phone = 'Enter your mobile number so the rider can call you.';
  else if (/[^\d]/.test(digits)) errors.phone = 'Use digits only.';
  else if (!/^9[678]/.test(digits)) errors.phone = 'A mobile number starts with 96, 97 or 98.';
  else if (digits.length !== 10) errors.phone = `A mobile number has 10 digits. You typed ${digits.length}.`;

  if (!address.trim()) errors.address = 'Tell us where to deliver.';
  else if (address.trim().length < 5) errors.address = 'Add a little more, such as a nearby landmark.';

  if (!inArea) errors.area = 'We deliver inside Biratchowk only. Please confirm your address is inside it.';

  return errors;
}

// Turns a failed request into something the customer can act on
function explain(error: unknown): Problem {
  const { response } = (error ?? {}) as { response?: { status?: number; data?: { message?: string } } };
  const status = response?.status;

  if (!navigator.onLine) {
    return {
      title: 'You are offline',
      detail: 'Check your internet connection, then look in My Orders before trying again.',
      unsure: true,
    };
  }
  if (status === 429) {
    return { title: 'Too many tries', detail: 'Please wait a minute, then try again.' };
  }
  if (status && status >= 400 && status < 500 && status !== 408) {
    const message = response?.data?.message ?? '';
    return {
      title: 'Your order was not placed',
      detail: message || 'Please check your details and try again.',
      showMenu: /unavailable/i.test(message),
    };
  }
  return {
    title: 'We couldn’t confirm your order',
    detail: 'Check My Orders before trying again, so you don’t order twice.',
    unsure: true,
  };
}

function readDraft(): Partial<Record<'phone' | 'address' | 'note', string>> {
  try {
    return JSON.parse(sessionStorage.getItem(DRAFT_KEY) ?? '{}') ?? {};
  } catch {
    return {};
  }
}

const card = 'rounded-2xl border border-[#355E58]/20 bg-[#FFFAF2] p-5 dark:border-[#72B0AB]/20 dark:bg-[#053229]';
const input =
  'w-full rounded-xl border-2 bg-[#FFFAF2] px-4 py-3 outline-none transition-colors focus:ring-4 focus:ring-[#355E58]/20 dark:bg-[#0B4136] dark:focus:ring-[#FE9179]/25';
const qtyButton =
  'flex size-9 items-center justify-center rounded-full border border-[#355E58]/40 dark:border-[#72B0AB]/40 disabled:opacity-30';

function ErrorText({ id, text }: { id: string; text?: string }) {
  return (
    <AnimatePresence initial={false}>
      {text && (
        <motion.p
          id={id}
          role="alert"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="overflow-hidden text-sm font-medium text-red-700 dark:text-red-400"
        >
          <span className="flex items-start gap-1.5 pt-1.5">
            <AlertCircle className="mt-0.5 size-4 shrink-0" /> {text}
          </span>
        </motion.p>
      )}
    </AnimatePresence>
  );
}

function Step({ number, title, children }: { number: number; title: string; children: ReactNode }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: number * 0.08 }}
      className={card}
    >
      <h2 className="mb-4 flex items-center gap-3 font-serif text-xl font-bold">
        <span className="flex size-8 items-center justify-center rounded-full bg-[#355E58] text-base text-[#FFFAF2] dark:bg-[#72B0AB] dark:text-[#053229]">
          {number}
        </span>
        {title}
      </h2>
      {children}
    </motion.section>
  );
}

export default function Checkout() {
  const { items, subtotal, updateQuantity, removeFromCart, clearCart, itemCount } = useCart();
  const [draft] = useState(readDraft);
  const [phone, setPhone] = useState(draft.phone ?? '');
  const [address, setAddress] = useState(draft.address ?? '');
  const [note, setNote] = useState(draft.note ?? '');
  const [inArea, setInArea] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH');
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [tried, setTried] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);
  const orderPlaced = useRef(false);
  const sending = useRef(false);
  const problemRef = useRef<HTMLDivElement>(null);
  const shake = useAnimationControls();

  const navigate = useNavigate();
  const isAuthenticated = useIsAuthenticated();
  const createOrder = useCreateOrder();
  const isQr = paymentMethod !== 'CASH';
  const total = `Rs ${subtotal.toFixed(2)}`;

  const errors = validate(phone, address, inArea);
  const errorCount = Object.keys(errors).length;
  // Errors wait until a field has been left, or the button pressed
  const shown = (f: Field) => (tried || touched[f] ? errors[f] : undefined);
  const leave = (f: Field) => () => setTouched((t) => ({ ...t, [f]: true }));
  const border = (f: Field) =>
    shown(f)
      ? 'border-red-600'
      : 'border-[#355E58]/25 focus:border-[#355E58] dark:border-[#72B0AB]/30 dark:focus:border-[#FE9179]';
  const aria = (f: Field) => ({
    'aria-invalid': Boolean(shown(f)),
    'aria-describedby': shown(f) ? `${f}-error` : undefined,
  });

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { replace: true, state: { from: '/checkout' } });
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (isAuthenticated && itemCount === 0 && !orderPlaced.current) {
      navigate('/menu', { replace: true });
    }
  }, [isAuthenticated, itemCount, navigate]);

  // Typed details survive a refresh or a detour to the menu
  useEffect(() => {
    if (orderPlaced.current) return;
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ phone, address, note }));
    } catch {
      // Storage can be blocked; checkout works without it
    }
  }, [phone, address, note]);

  useEffect(() => {
    problemRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    problemRef.current?.focus({ preventScroll: true });
  }, [problem]);

  const handlePlaceOrder = async (event: FormEvent) => {
    event.preventDefault();
    if (sending.current) return; // a double tap must not order twice
    setProblem(null);
    setTried(true);

    const first = FIELDS.find((f) => errors[f]);
    if (first) {
      shake.start({ x: [0, -10, 10, -6, 6, 0], transition: { duration: 0.4 } });
      const element = document.getElementById(first);
      element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      element?.focus({ preventScroll: true });
      return;
    }

    sending.current = true;
    try {
      const response = await createOrder.mutateAsync({
        phone: cleanPhone(phone),
        address: address.trim(),
        orderNote: note.trim() || undefined,
        paymentMethod,
        items: items.map((item) => ({
          menuItemId: item.menuItemId,
          variantId: item.variantId,
          quantity: item.quantity,
        })),
      });

      if (!response?.id) {
        setProblem(explain(undefined));
        return;
      }

      orderPlaced.current = true;
      try {
        sessionStorage.removeItem(DRAFT_KEY);
      } catch {
        // Nothing to clean up
      }
      clearCart();
      navigate(`/track/${response.id}`, { replace: true, state: { from: '/checkout' } });
    } catch (error) {
      if ((error as { response?: { status?: number } }).response?.status === 401) {
        navigate('/login', { replace: true, state: { from: '/checkout' } });
        return;
      }
      setProblem(explain(error));
    } finally {
      sending.current = false;
    }
  };

  const seo = (
    <SeoHead
      title="Checkout — Dreams Cafe"
      description="Complete your order and delivery details at Dreams Cafe."
      canonicalPath="/checkout"
      noindex
    />
  );

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FFEDD1] dark:bg-[#031F19]">
        {seo}
        <Loader2 role="status" aria-label="Loading" className="size-8 animate-spin text-[#355E58] dark:text-[#72B0AB]" />
      </div>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#FFEDD1] font-display text-[#053229] dark:bg-[#031F19] dark:text-[#FFFAF2]">
        {seo}
        <Header variant="checkout" />

        <form noValidate onSubmit={handlePlaceOrder}>
          <main className="mx-auto max-w-2xl space-y-4 px-3 pb-48 pt-5">
            <Step number={1} title="Your order">
              <ul>
                <AnimatePresence initial={false}>
                  {items.map((item) => (
                    <motion.li
                      key={item.id}
                      layout
                      exit={{ opacity: 0, x: -60 }}
                      className="flex items-center gap-3 border-b border-dashed border-[#355E58]/25 py-3 last:border-0 dark:border-[#72B0AB]/25"
                    >
                      {item.image && (
                        <img src={item.image} alt="" className="size-14 shrink-0 rounded-lg object-cover" />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="font-serif text-lg leading-snug">{item.name}</p>
                        <p className="text-sm font-semibold text-[#355E58] dark:text-[#FE9179]">
                          Rs {(toNumber(item.price) * item.quantity).toFixed(2)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          className={qtyButton}
                          disabled={item.quantity <= 1 || createOrder.isPending}
                          aria-label={`Decrease ${item.name}`}
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        >
                          <Minus className="size-4" />
                        </button>
                        <span className="w-6 text-center font-bold tabular-nums">{item.quantity}</span>
                        <button
                          type="button"
                          className={qtyButton}
                          disabled={item.quantity >= MAX_QUANTITY || createOrder.isPending}
                          aria-label={`Increase ${item.name}`}
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        >
                          <Plus className="size-4" />
                        </button>
                        <button
                          type="button"
                          className="p-2 text-red-700 disabled:opacity-30 dark:text-red-400"
                          disabled={createOrder.isPending}
                          aria-label={`Remove ${item.name}`}
                          onClick={() => removeFromCart(item.id)}
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
              <Link to="/menu" className="mt-2 inline-flex items-center gap-1 text-sm font-semibold underline">
                <Plus className="size-4" /> Add more food
              </Link>
            </Step>

            <Step number={2} title="Where to deliver">
              <p className="mb-4 flex items-center gap-2 text-sm font-semibold">
                <MapPin className="size-4 text-[#355E58] dark:text-[#FE9179]" /> Delivery inside Biratchowk only
              </p>

              <label htmlFor="phone" className="mb-1 block text-sm font-semibold">Mobile number</label>
              <div className="relative">
                <input
                  id="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  maxLength={18}
                  placeholder="98XXXXXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  onBlur={leave('phone')}
                  className={`${input} pr-11 ${border('phone')}`}
                  {...aria('phone')}
                />
                {!errors.phone && (
                  <Check aria-hidden className="absolute right-3 top-3.5 size-5 text-green-700 dark:text-[#72B0AB]" />
                )}
              </div>
              <ErrorText id="phone-error" text={shown('phone')} />

              <label htmlFor="address" className="mb-1 mt-4 block text-sm font-semibold">Delivery address</label>
              <textarea
                id="address"
                rows={2}
                maxLength={300}
                autoComplete="street-address"
                placeholder="Tole and a nearby landmark"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                onBlur={leave('address')}
                className={`${input} resize-none ${border('address')}`}
                {...aria('address')}
              />
              <ErrorText id="address-error" text={shown('address')} />

              <label className="mt-3 flex cursor-pointer items-start gap-3 text-sm font-medium">
                <input
                  id="area"
                  type="checkbox"
                  checked={inArea}
                  onChange={(e) => {
                    setInArea(e.target.checked);
                    leave('area')();
                  }}
                  className="mt-0.5 size-5 shrink-0 accent-[#355E58] dark:accent-[#FE9179]"
                  {...aria('area')}
                />
                My address is inside Biratchowk
              </label>
              <ErrorText id="area-error" text={shown('area')} />

              <label htmlFor="note" className="mb-1 mt-4 block text-sm font-semibold">
                Note for the kitchen <span className="font-normal opacity-60">(optional)</span>
              </label>
              <textarea
                id="note"
                rows={2}
                maxLength={500}
                placeholder="Less spicy, no onion…"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className={`${input} resize-none border-[#355E58]/25 focus:border-[#355E58] dark:border-[#72B0AB]/30 dark:focus:border-[#FE9179]`}
              />
            </Step>

            <Step number={3} title="Payment">
              <div role="radiogroup" aria-label="Payment method" className="grid grid-cols-2 gap-3">
                {([
                  { value: 'CASH', label: 'Cash on delivery', Icon: Banknote },
                  { value: 'QR', label: 'Pay by QR', Icon: QrCode },
                ] as const).map(({ value, label, Icon }) => (
                  <label
                    key={value}
                    className={`relative flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 p-4 text-center text-sm font-semibold focus-within:ring-4 focus-within:ring-[#355E58]/20 dark:focus-within:ring-[#FE9179]/25 ${
                      paymentMethod === value
                        ? 'border-[#355E58] bg-[#355E58]/10 dark:border-[#FE9179] dark:bg-[#FE9179]/10'
                        : 'border-[#355E58]/20 dark:border-[#72B0AB]/25'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === value}
                      onChange={() => setPaymentMethod(value)}
                      className="sr-only"
                    />
                    <Icon className="size-6 text-[#355E58] dark:text-[#FE9179]" />
                    {label}
                    {paymentMethod === value && <Check aria-hidden className="absolute right-2 top-2 size-4" />}
                  </label>
                ))}
              </div>

              <AnimatePresence initial={false}>
                {isQr && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden text-center"
                  >
                    <p className="pt-4 text-lg font-bold">Pay {total}</p>
                    <img src="/qr.jpg" alt="Dreams Cafe payment QR code" className="mx-auto mt-2 w-60 max-w-full rounded-xl bg-[#FFFAF2] p-2" />
                    <a href="/qr.jpg" download="dreams-cafe-qr.jpg" className="mt-2 inline-block font-semibold underline">
                      Save QR
                    </a>
                    <p className="mt-2 text-sm opacity-70">
                      Scan with any payment app, or save the QR and open it in your app. After paying,
                      come back and place your order.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </Step>

            <AnimatePresence>
              {problem && (
                <motion.div
                  ref={problemRef}
                  role="alert"
                  tabIndex={-1}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex gap-3 rounded-2xl border-2 border-red-600 bg-red-50 p-4 text-red-800 dark:bg-red-950 dark:text-red-200"
                >
                  {problem.unsure ? <WifiOff className="size-6 shrink-0" /> : <AlertCircle className="size-6 shrink-0" />}
                  <div className="space-y-1 text-sm">
                    <p className="text-base font-bold">{problem.title}</p>
                    <p>{problem.detail}</p>
                    {isQr && <p className="font-bold">If you already paid, do not pay again.</p>}
                    <p className="flex flex-wrap gap-x-4 pt-1 font-bold underline">
                      {problem.showMenu && <Link to="/menu">Check the menu</Link>}
                      {problem.unsure && <Link to="/orders">My Orders</Link>}
                      <a href={`tel:+977${CAFE_PHONE}`}>Call {CAFE_PHONE}</a>
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </main>

          <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#355E58]/20 bg-[#FFFAF2] px-3 pb-4 pt-3 dark:border-[#72B0AB]/20 dark:bg-[#053229]">
            <div className="mx-auto max-w-2xl">
              <div className="mb-2 flex justify-between text-sm">
                <span>
                  Delivery <b className="text-green-700 dark:text-green-400">Free</b>
                </span>
                <span className="text-base font-bold">Total {total}</span>
              </div>
              {tried && errorCount > 0 && (
                <p className="mb-2 text-center text-sm font-semibold text-red-700 dark:text-red-400">
                  {errorCount === 1 ? '1 thing needs' : `${errorCount} things need`} your attention above
                </p>
              )}
              <motion.button
                type="submit"
                animate={shake}
                disabled={createOrder.isPending || items.length === 0}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#355E58] py-4 text-lg font-bold text-[#FFFAF2] dark:bg-[#FE9179] dark:text-[#053229] disabled:opacity-60"
              >
                {createOrder.isPending ? (
                  <>
                    <Loader2 className="size-5 animate-spin" /> Sending your order…
                  </>
                ) : (
                  `${isQr ? 'I’ve paid, place order' : 'Place order'} • ${total}`
                )}
              </motion.button>
            </div>
          </div>
        </form>
      </div>
    </MotionConfig>
  );
}
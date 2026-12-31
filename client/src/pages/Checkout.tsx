import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Minus, Plus, CreditCard, QrCode, Loader2, Trash2, AlertCircle } from 'lucide-react';
import { Header, CartStatusBar } from '../components';
import { SeoHead } from '../components/SeoHead';
import { useCreateOrder, useIsAuthenticated } from '../hooks';
import { useCart } from '../context/CartContext';
import type { PaymentMethod } from '../types';
import { toNumber } from '../lib';

const card = 'bg-white dark:bg-slate-800 rounded-2xl p-6 border border-primary/10';
const field = 'w-full px-4 py-2 rounded-lg border bg-white dark:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-primary';
const qtyButton = 'inline-flex items-center justify-center w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-600';

function FieldError({ text }: { text?: string }) {
  if (!text) return null;
  return (
    <p role="alert" className="mt-1 text-sm text-red-500 flex items-center gap-1">
      <AlertCircle className="w-3 h-3" /> {text}
    </p>
  );
}

export default function Checkout() {
  const { items, subtotal, updateQuantity, removeFromCart, clearCart, itemCount } = useCart();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [orderNote, setOrderNote] = useState('');
  const [errors, setErrors] = useState<{ phone?: string; address?: string }>({});
  const [submitError, setSubmitError] = useState(false);
  const orderPlaced = useRef(false);

  const navigate = useNavigate();
  const isAuthenticated = useIsAuthenticated();
  const createOrder = useCreateOrder();
  const isQr = paymentMethod !== 'CASH';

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

  const handlePlaceOrder = async () => {
    setSubmitError(false);

    if (items.length === 0) {
      navigate('/menu', { replace: true });
      return;
    }

    const cleanPhone = phone.replace(/[\s\-()]/g, '');
    const trimmedAddress = address.trim();
    const nextErrors = {
      phone: /^(\+?977)?9[678]\d{8}$/.test(cleanPhone) ? undefined : 'Enter a valid Nepali mobile number',
      address: trimmedAddress.length >= 5 ? undefined : 'Delivery address must be at least 5 characters',
    };
    setErrors(nextErrors);
    if (nextErrors.phone || nextErrors.address) return;

    try {
      const response = await createOrder.mutateAsync({
        phone: cleanPhone,
        address: trimmedAddress,
        orderNote: orderNote.trim() || undefined,
        paymentMethod,
        items: items.map((item) => ({
          menuItemId: item.menuItemId,
          variantId: item.variantId,
          quantity: item.quantity,
        })),
      });

      if (!response?.id) {
        setSubmitError(true);
        return;
      }

      orderPlaced.current = true;
      clearCart();
      navigate(`/track/${response.id}`, { replace: true, state: { from: '/checkout' } });
    } catch {
      setSubmitError(true);
    }
  };

  const seoMeta = (
    <SeoHead
      title="Checkout — Dreams Cafe"
      description="Complete your order and delivery details at Dreams Cafe."
      canonicalPath="/checkout"
      noindex
    />
  );

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background-light dark:bg-background-dark">
        {seoMeta}
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-slate-100 min-h-screen">
      {seoMeta}
      <Header variant="checkout" />

      <main className="max-w-3xl mx-auto px-4 py-8 pb-32 space-y-8">
        <h1 className="text-2xl font-black">Review Order</h1>

        <section className="space-y-4">
          <h2 className="text-lg font-bold">Order Items</h2>
          {items.map((item) => (
            <div key={item.id} className="flex gap-4 bg-white dark:bg-slate-800 rounded-2xl p-4 border border-primary/10">
              {item.image ? (
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-20 h-20 rounded-xl object-cover shrink-0"
                />
              ) : (
                <div className="w-20 h-20 rounded-xl bg-slate-100 dark:bg-slate-700 shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <h3 className="font-bold">{item.name}</h3>
                <div className="mt-2 flex items-center gap-3">
                  <button
                    type="button"
                    className={qtyButton}
                    aria-label={`Decrease ${item.name}`}
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span>{item.quantity}</span>
                  <button
                    type="button"
                    className={qtyButton}
                    aria-label={`Increase ${item.name}`}
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="flex flex-col items-end justify-between">
                <p className="font-bold text-primary">Rs {(toNumber(item.price) * item.quantity).toFixed(2)}</p>
                <button
                  type="button"
                  className="p-2 text-red-500"
                  aria-label={`Remove ${item.name}`}
                  onClick={() => removeFromCart(item.id)}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </section>

        <section className={`${card} space-y-4`}>
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <MapPin className="w-5 h-5 text-primary" /> Delivery Details
          </h2>
          <div>
            <label htmlFor="phone" className="block text-sm font-medium mb-1">Phone Number</label>
            <input
              id="phone"
              type="tel"
              autoComplete="tel"
              placeholder="98XXXXXXXX"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={`${field} ${errors.phone ? 'border-red-500' : 'border-slate-300 dark:border-slate-600'}`}
            />
            <FieldError text={errors.phone} />
          </div>
          <div>
            <label htmlFor="address" className="block text-sm font-medium mb-1">Delivery Address</label>
            <textarea
              id="address"
              rows={2}
              placeholder="Area and nearby landmark"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className={`${field} resize-none ${errors.address ? 'border-red-500' : 'border-slate-300 dark:border-slate-600'}`}
            />
            <FieldError text={errors.address} />
          </div>
          <div>
            <label htmlFor="note" className="block text-sm font-medium mb-1">Order Note (Optional)</label>
            <textarea
              id="note"
              rows={2}
              placeholder="Any special instructions..."
              value={orderNote}
              onChange={(e) => setOrderNote(e.target.value)}
              className={`${field} resize-none border-slate-300 dark:border-slate-600`}
            />
          </div>
        </section>

        <section className={`${card} space-y-3`}>
          <h2 className="text-lg font-bold">Order Summary</h2>
          <div className="flex justify-between"><span>Subtotal</span><span>Rs {subtotal.toFixed(2)}</span></div>
          <div className="flex justify-between"><span>Delivery</span><span className="text-green-600">Free</span></div>
          <div className="flex justify-between border-t border-slate-200 dark:border-slate-700 pt-3 font-bold text-lg">
            <span>Total</span><span className="text-primary">Rs {subtotal.toFixed(2)}</span>
          </div>
        </section>

        <section className={card}>
          <h2 className="flex items-center gap-2 text-lg font-bold mb-4">
            <CreditCard className="w-5 h-5 text-primary" /> Payment Method
          </h2>
          <div className="space-y-3" role="radiogroup" aria-label="Payment Method">
            {([
              { value: 'CASH', label: 'Cash on Delivery', Icon: CreditCard },
              { value: 'QR', label: 'Pay by QR', Icon: QrCode },
            ] as const).map(({ value, label, Icon }) => (
              <label
                key={value}
                className={`flex items-center gap-3 p-3 border rounded-xl cursor-pointer ${
                  paymentMethod === value ? 'border-primary bg-primary/5' : 'border-slate-200 dark:border-slate-600'
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === value}
                  onChange={() => setPaymentMethod(value)}
                />
                <Icon className="w-5 h-5 text-primary" />
                <span className="font-medium">{label}</span>
              </label>
            ))}
          </div>

          {isQr && (
            <div className="mt-4 flex flex-col items-center gap-3 text-center">
              <p className="font-bold text-lg">Pay Rs {subtotal.toFixed(2)}</p>
              <img src="/qr.jpg" alt="Dreams Cafe payment QR code" className="w-64 max-w-full rounded-xl bg-white p-2" />
              <a href="/qr.jpg" download="dreams-cafe-qr.jpg" className="font-semibold underline">Save QR</a>
              <p className="text-sm text-slate-500">
                Scan with any payment app. On your phone, save the QR and scan it to process payment. After successful payment, come back and place your order.
              </p>
            </div>
          )}
        </section>

        <div>
          {submitError && (
            <div role="alert" className="mb-4 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-300">
              <p className="font-bold">We couldn&apos;t confirm your order.</p>
              {isQr && <p className="font-bold">If you already paid, do not pay again.</p>}
              <p>
                Check <Link to="/orders" className="underline">My Orders</Link> before trying again,
                or call <a href="tel:+9779707201255" className="underline">9707201255</a>.
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={handlePlaceOrder}
            disabled={createOrder.isPending || items.length === 0}
            className="w-full flex items-center justify-center gap-2 bg-primary text-background-dark font-black text-lg py-4 rounded-xl disabled:opacity-50"
          >
            {createOrder.isPending ? (
              <><Loader2 className="w-5 h-5 animate-spin" /> Processing...</>
            ) : (
              `${isQr ? "I've Paid, Place Order" : 'Place Order'} • Rs ${subtotal.toFixed(2)}`
            )}
          </button>
        </div>
      </main>

      <CartStatusBar />
    </div>
  );
}
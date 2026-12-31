import { Link, useParams, useLocation } from 'react-router-dom';
import { useTrackOrder, useCancelOrder } from '../hooks';
import { SeoHead } from '../components/SeoHead';
import { X, Check, User, MessageCircle, Phone, Loader2, PartyPopper, AlertTriangle, Ban } from 'lucide-react';
import { useState } from 'react';
import type { OrderItem as OrderItemType, OrderStatusLegacy as OrderStatusType } from '../types';
import { toNumber } from '../lib';

// Map server order status to UI status
const statusMap: Record<string, OrderStatusType> = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  PREPARING: 'preparing',
  ON_THE_WAY: 'out_for_delivery',
  COMPLETED: 'delivered',
  CANCELLED: 'cancelled',
};

const statusSteps: { status: OrderStatusType; label: string }[] = [
  { status: 'confirmed', label: 'Order Confirmed' },
  { status: 'preparing', label: 'Preparing' },
  { status: 'ready', label: 'Ready for Pickup' },
  { status: 'out_for_delivery', label: 'Out for Delivery' },
  { status: 'delivered', label: 'Delivered' },
];

const getStepIndex = (status: OrderStatusType): number => {
  return statusSteps.findIndex((step) => step.status === status);
};

const getDisplayStatus = (status: string): string => {
  const mapped = statusMap[status];
  return mapped || status.toLowerCase();
};

// Component to verify order items match
function OrderItemsVerification({ orderItems }: { orderItems: OrderItemType[] }) {
  const itemsWithDetails = orderItems.filter((item) => item.menuItem || item.itemName);
  const itemsWithoutDetails = orderItems.filter((item) => !item.menuItem && !item.itemName);

  const hasAllDetails = itemsWithoutDetails.length === 0;
  const totalItems = orderItems.length;
  const verifiedItems = itemsWithDetails.length;

  if (hasAllDetails) {
    return (
      <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-3 mb-4 flex items-center gap-2">
        <Check className="w-4 h-4 text-green-600 dark:text-green-400" />
        <span className="text-sm text-green-700 dark:text-green-300">
          All {verifiedItems} items verified
        </span>
      </div>
    );
  }

  return (
    <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-3 mb-4 flex items-center gap-2">
      <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
      <span className="text-sm text-amber-700 dark:text-amber-300">
        {itemsWithoutDetails.length} of {totalItems} items cannot be verified
      </span>
    </div>
  );
}

export default function TrackOrder() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const isNewOrder =
    location.state?.from === '/checkout' || new URLSearchParams(location.search).get('new') === 'true';

  const { data: order, isLoading, error } = useTrackOrder(id || '');
  const cancelOrder = useCancelOrder();
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('');

  const displayOrder = order && !error ? order : null;
  const uiStatus = order ? getDisplayStatus(order.status) : displayOrder?.status || 'pending';
  const currentStepIndex = getStepIndex(uiStatus as OrderStatusType);

  const estimatedDelivery = order?.createdAt
    ? new Date(new Date(order.createdAt).getTime() + 45 * 60000).toISOString()
    : null;

  const orderLabel = order?.shortId || id || 'Order';
  const seoMeta = (
    <SeoHead
      title={`Track Order #${orderLabel} — Dreams Cafe`}
      description="Live order status and delivery tracking for Dreams Cafe."
      canonicalPath={id ? `/track/${id}` : '/track'}
      noindex
    />
  );

  if (isLoading) {
    return (
      <div className="bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-slate-100 min-h-screen flex items-center justify-center">
        {seoMeta}
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!displayOrder) {
    return (
      <div className="bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-slate-100 min-h-screen flex flex-col items-center justify-center px-4">
        {seoMeta}
        <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mb-4">
          <AlertTriangle className="w-8 h-8 text-red-600 dark:text-red-400" />
        </div>
        <h2 className="text-xl font-bold mb-2">Order Not Found</h2>
        <p className="text-slate-500 dark:text-slate-400 text-center mb-6">
          We couldn&apos;t find an order with ID &ldquo;{id}&rdquo;. Please check your order ID and try again.
        </p>
        <Link
          to="/orders"
          className="bg-primary text-background-dark font-black px-6 py-3 rounded-xl hover:opacity-90 transition-opacity"
        >
          View My Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-slate-100 min-h-screen">
      {seoMeta}
      {/* Header */}
      <header className="absolute top-0 left-0 w-full z-10 px-4 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <Link
            to="/menu"
            aria-label="Close order tracking"
            className="size-10 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md flex items-center justify-center rounded-full shadow-sm hover:bg-white dark:hover:bg-slate-800 transition-colors border border-slate-200 dark:border-slate-700"
          >
            <X className="w-5 h-5" />
          </Link>
          <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md px-4 py-2 rounded-full shadow-sm border border-slate-200 dark:border-slate-700 font-bold text-sm">
            Order #{order?.shortId || displayOrder?.id || 'N/A'}
          </div>
        </div>
      </header>

      <main className="pt-24 pb-8 px-4 max-w-3xl mx-auto">
        {isNewOrder && (
          <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-2xl p-4 mb-6 flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 dark:bg-green-900/40 rounded-full flex items-center justify-center shrink-0">
              <PartyPopper className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <h3 className="font-bold text-green-800 dark:text-green-300">Order Placed Successfully!</h3>
              <p className="text-sm text-green-700 dark:text-green-400">
                Your order has been received and is being processed.
              </p>
            </div>
          </div>
        )}

        {/* Order Status Card */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 mb-6 border border-primary/10">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mb-4">
              {uiStatus === 'delivered' ? (
                <Check className="w-8 h-8 text-primary" />
              ) : (
                <svg className="w-8 h-8 text-primary" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z" />
                </svg>
              )}
            </div>
            <h1 className="text-2xl font-black mb-2">
              {uiStatus === 'preparing'
                ? 'Preparing Your Order'
                : uiStatus === 'ready'
                  ? 'Ready for Pickup'
                  : uiStatus === 'out_for_delivery'
                    ? 'On the Way'
                    : uiStatus === 'delivered'
                      ? 'Delivered'
                      : uiStatus === 'cancelled'
                        ? 'Order Cancelled'
                        : 'Order Confirmed'}
            </h1>
            {estimatedDelivery && (
              <p className="text-slate-500 dark:text-slate-400">
                Estimated delivery:{' '}
                {new Date(estimatedDelivery).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            )}
          </div>

          {/* Progress Steps */}
          {uiStatus !== 'cancelled' && (
            <div className="relative">
              <div className="absolute top-5 left-0 right-0 h-0.5 bg-slate-200 dark:bg-slate-700" />
              <div
                className="absolute top-5 left-0 h-0.5 bg-primary transition-all duration-500"
                style={{
                  width: `${(Math.max(0, currentStepIndex) / (statusSteps.length - 1)) * 100}%`,
                }}
              />
              <div className="relative flex justify-between">
                {statusSteps.map((step, index) => {
                  const isCompleted = index <= currentStepIndex;
                  const isCurrent = index === currentStepIndex;
                  const isConfirmed = step.status === 'confirmed';
                  const showGreenTick = isConfirmed && uiStatus === 'pending';
                  return (
                    <div key={step.status} className="flex flex-col items-center">
                      <div
                        className={`size-10 rounded-full flex items-center justify-center transition-all ${
                          showGreenTick
                            ? 'bg-green-500 text-white'
                            : isCompleted
                              ? 'bg-primary text-background-dark'
                              : 'bg-slate-200 dark:bg-slate-700 text-slate-400'
                        } ${isCurrent ? 'ring-4 ring-primary/20' : ''}`}
                      >
                        {showGreenTick || isCompleted ? (
                          <Check className="w-5 h-5" />
                        ) : (
                          <div className="w-2 h-2 rounded-full bg-current" />
                        )}
                      </div>
                      <span
                        className={`text-xs mt-2 font-medium text-center ${
                          isCompleted ? 'text-primary' : 'text-slate-400'
                        }`}
                      >
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Delivery Info */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 mb-6 border border-primary/10">
          <h2 className="text-lg font-bold mb-4">Delivery Details</h2>
          <div className="flex items-start gap-4">
            <User className="w-5 h-5 text-primary" />
            <div>
              <p className="font-medium">{order?.address || 'Customer'}</p>
              <p className="text-slate-500 dark:text-slate-400 text-sm">
                {order?.phone || 'Contact number'}
              </p>
            </div>
          </div>
        </div>

        {/* Order Items */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 mb-6 border border-primary/10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold">Order Items</h2>
            <span className="text-sm text-slate-500">
              #{order?.shortId || displayOrder?.id || 'N/A'}
            </span>
          </div>

          {order && <OrderItemsVerification orderItems={order.items} />}

          <div className="space-y-3">
            {(order?.items || displayOrder?.items || []).map((item: OrderItemType, index: number) => {
              const itemName = item.itemName || item.menuItem?.name || 'Unknown Item';
              const itemImage = item.menuItem?.image || '';
              const lineTotal = toNumber(item.price) * item.quantity;

              return (
                <div key={item.id ?? index} className="flex items-center gap-3">
                  {itemImage ? (
                    <div
                      className="w-12 h-12 rounded-lg bg-center bg-cover shrink-0"
                      style={{ backgroundImage: `url("${itemImage}")` }}
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-lg bg-slate-100 dark:bg-slate-700 shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">
                      {itemName}
                      {item.variantName ? (
                        <span className="ml-2 text-xs font-semibold text-primary">
                          ({item.variantName})
                        </span>
                      ) : null}
                    </p>
                    <p className="text-sm text-slate-500">Qty: {item.quantity}</p>
                  </div>
                  <p className="font-medium">Rs {lineTotal.toFixed(2)}</p>
                </div>
              );
            })}
          </div>
          <div className="border-t border-slate-200 dark:border-slate-700 mt-4 pt-4 flex justify-between">
            <span className="font-bold">Total</span>
            <span className="font-bold text-primary">
              Rs {toNumber(order?.grandTotal ?? '0').toFixed(2)}
            </span>
          </div>
        </div>

        {/* Help Section */}
        <div className="text-center">
          <p className="text-slate-500 dark:text-slate-400 mb-4">Need help with your order?</p>
          <div className="flex gap-4 justify-center">
            <button
              type="button"
              className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 rounded-xl border border-primary/10 font-medium hover:bg-primary/5 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Chat
            </button>
            <a
              href="tel:+9779707201255"
              className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 rounded-xl border border-primary/10 font-medium hover:bg-primary/5 transition-colors"
            >
              <Phone className="w-4 h-4" />
              Call
            </a>
          </div>
        </div>

        {/* Cancel Order Section - Only show for PENDING orders */}
        {order?.status === 'PENDING' && (
          <div className="mt-6">
            <button
              type="button"
              onClick={() => setShowCancelModal(true)}
              className="w-full flex items-center justify-center gap-2 py-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 font-bold rounded-xl border border-red-200 dark:border-red-800 hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors"
            >
              <Ban className="w-5 h-5" />
              Cancel Order
            </button>
          </div>
        )}

        {/* Cancel Confirmation Modal */}
        {showCancelModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
              onClick={() => setShowCancelModal(false)}
            />
            <div className="relative bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-md shadow-xl">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-red-100 dark:bg-red-900/40 rounded-full flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold">Cancel Order?</h3>
                  <p className="text-sm text-slate-500">This action cannot be undone</p>
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Reason for cancellation</label>
                <textarea
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="Please tell us why you're cancelling..."
                  className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 resize-none focus:outline-none focus:ring-2 focus:ring-primary/50"
                  rows={3}
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowCancelModal(false);
                    setCancelReason('');
                  }}
                  className="flex-1 py-3 rounded-xl font-bold border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                >
                  Keep Order
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (cancelReason.trim().length < 3) {
                      alert('Please provide a reason for cancellation');
                      return;
                    }
                    cancelOrder.mutate(
                      { id: id!, reason: cancelReason },
                      {
                        onSuccess: () => {
                          setShowCancelModal(false);
                        },
                      },
                    );
                  }}
                  disabled={cancelOrder.isPending}
                  className="flex-1 py-3 rounded-xl font-bold bg-red-600 text-white hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {cancelOrder.isPending ? (
                    <>
                      <Loader2 className="w-5 h-5 inline animate-spin mr-2" />
                      Cancelling...
                    </>
                  ) : (
                    'Confirm Cancel'
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Back to Menu */}
        <Link
          to="/menu"
          className="block w-full mt-6 bg-primary text-background-dark font-black py-4 rounded-xl text-center hover:opacity-90 transition-opacity"
        >
          Order More
        </Link>
      </main>
    </div>
  );
}
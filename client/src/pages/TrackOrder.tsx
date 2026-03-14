import { Link, useParams } from 'react-router-dom';
import { mockOrder } from '../data/mockData';
import type { OrderStatus as OrderStatusType } from '../data/mockData';
import { useTrackOrder } from '../hooks';
import { X, Check, User, MessageCircle, Phone, Loader2 } from 'lucide-react';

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
  return statusSteps.findIndex(step => step.status === status);
};

const getDisplayStatus = (status: string): string => {
  const mapped = statusMap[status];
  return mapped || status.toLowerCase();
};

export default function TrackOrder() {
  const { id } = useParams<{ id: string }>();
  
  // Try to fetch order from API
  const { data: order, isLoading } = useTrackOrder(id || '');

  // Use API data if available, otherwise fall back to mock data
  const displayOrder = order || mockOrder;
  
  // Convert server status to UI status
  const uiStatus = order ? getDisplayStatus(order.status) : displayOrder.status;
  const currentStepIndex = getStepIndex(uiStatus as OrderStatusType);

  // Format date
  const estimatedDelivery = order?.createdAt 
    ? new Date(new Date(order.createdAt).getTime() + 45 * 60000).toISOString()
    : '2024-03-14T11:15:00Z';

  if (isLoading) {
    return (
      <div className="bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-slate-100 min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-slate-100 min-h-screen">
      {/* Header */}
      <header className="absolute top-0 left-0 w-full z-10 px-4 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <Link to="/menu" className="size-10 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md flex items-center justify-center rounded-full shadow-sm hover:bg-white dark:hover:bg-slate-800 transition-colors border border-slate-200 dark:border-slate-700">
            <X className="w-5 h-5" />
          </Link>
          <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md px-4 py-2 rounded-full shadow-sm border border-slate-200 dark:border-slate-700 font-bold text-sm">
            Order #{order?.shortId || displayOrder.id}
          </div>
        </div>
      </header>

      <main className="pt-24 pb-8 px-4 max-w-3xl mx-auto">
        {/* Order Status Card */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 mb-6 border border-primary/10">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mb-4">
              {uiStatus === 'delivered' ? (
                <Check className="w-8 h-8 text-primary" />
              ) : (
                <svg className="w-8 h-8 text-primary" fill="currentColor" viewBox="0 0 24 24"><path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z"/></svg>
              )}
            </div>
            <h1 className="text-2xl font-black mb-2">
              {uiStatus === 'preparing' ? 'Preparing Your Order' : 
               uiStatus === 'ready' ? 'Ready for Pickup' :
               uiStatus === 'out_for_delivery' ? 'On the Way' :
               uiStatus === 'delivered' ? 'Delivered' : 
               uiStatus === 'cancelled' ? 'Order Cancelled' : 'Order Confirmed'}
            </h1>
            <p className="text-slate-500 dark:text-slate-400">
              {estimatedDelivery && `Estimated delivery: ${new Date(estimatedDelivery).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}
            </p>
          </div>

          {/* Progress Steps */}
          {uiStatus !== 'cancelled' && (
            <div className="relative">
              <div className="absolute top-5 left-0 right-0 h-0.5 bg-slate-200 dark:bg-slate-700"></div>
              <div 
                className="absolute top-5 left-0 h-0.5 bg-primary transition-all duration-500"
                style={{ width: `${(currentStepIndex / (statusSteps.length - 1)) * 100}%` }}
              ></div>
              <div className="relative flex justify-between">
                {statusSteps.map((step, index) => {
                  const isCompleted = index <= currentStepIndex;
                  const isCurrent = index === currentStepIndex;
                  return (
                    <div key={step.status} className="flex flex-col items-center">
                      <div 
                        className={`size-10 rounded-full flex items-center justify-center transition-all ${
                          isCompleted 
                            ? 'bg-primary text-background-dark' 
                            : 'bg-slate-200 dark:bg-slate-700 text-slate-400'
                        } ${isCurrent ? 'ring-4 ring-primary/20' : ''}`}
                      >
                        {isCompleted ? (
                          <Check className="w-5 h-5" />
                        ) : (
                          <div className="w-2 h-2 rounded-full bg-current" />
                        )}
                      </div>
                      <span className={`text-xs mt-2 font-medium ${isCompleted ? 'text-primary' : 'text-slate-400'}`}>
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
              <p className="text-slate-500 dark:text-slate-400 text-sm">{order?.phone || 'Contact number'}</p>
            </div>
          </div>
        </div>

        {/* Order Items */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 mb-6 border border-primary/10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold">Order Items</h2>
            <span className="text-sm text-slate-500">#{order?.shortId || displayOrder.id}</span>
          </div>
          <div className="space-y-3">
            {(order?.items || displayOrder.items).map((item: any, index: number) => (
              <div key={index} className="flex items-center gap-3">
                <div 
                  className="w-12 h-12 rounded-lg bg-center bg-cover"
                  style={{ backgroundImage: `url("${item.image || 'https://via.placeholder.com/48'}")` }}
                />
                <div className="flex-1">
                  <p className="font-medium">{item.name || item.menuItemId}</p>
                  <p className="text-sm text-slate-500">Qty: {item.quantity}</p>
                </div>
                <p className="font-medium">${(parseFloat(String(item.price).replace('$', '')) * item.quantity).toFixed(2)}</p>
              </div>
            ))}
          </div>
          <div className="border-t border-slate-200 dark:border-slate-700 mt-4 pt-4 flex justify-between">
            <span className="font-bold">Total</span>
            <span className="font-bold text-primary">${order?.grandTotal || '0.00'}</span>
          </div>
        </div>

        {/* Help Section */}
        <div className="text-center">
          <p className="text-slate-500 dark:text-slate-400 mb-4">Need help with your order?</p>
          <div className="flex gap-4 justify-center">
            <button className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 rounded-xl border border-primary/10 font-medium hover:bg-primary/5 transition-colors">
              <MessageCircle className="w-4 h-4" />
              Chat
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 rounded-xl border border-primary/10 font-medium hover:bg-primary/5 transition-colors">
              <Phone className="w-4 h-4" />
              Call
            </button>
          </div>
        </div>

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

import { Link } from 'react-router-dom';
import { mockOrder } from '../data/mockData';
import type { OrderStatus } from '../data/mockData';
import { X, Check, User, MessageCircle, Phone } from 'lucide-react';

const statusSteps: { status: OrderStatus; label: string; icon: string }[] = [
  { status: 'confirmed', label: 'Order Confirmed', icon: 'check_circle' },
  { status: 'preparing', label: 'Preparing', icon: 'restaurant' },
  { status: 'ready', label: 'Ready for Pickup', icon: 'takeout_dining' },
  { status: 'out_for_delivery', label: 'Out for Delivery', icon: 'delivery_dining' },
  { status: 'delivered', label: 'Delivered', icon: 'home' },
];

const getStepIndex = (status: OrderStatus): number => {
  return statusSteps.findIndex(step => step.status === status);
};

export default function TrackOrder() {
  const { id, status, items, total, estimatedDelivery, customerName, deliveryAddress } = mockOrder;
  const currentStepIndex = getStepIndex(status);

  return (
    <div className="bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-slate-100 min-h-screen">
      {/* Header */}
      <header className="absolute top-0 left-0 w-full z-10 px-4 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <Link to="/menu" className="size-10 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md flex items-center justify-center rounded-full shadow-sm hover:bg-white dark:hover:bg-slate-800 transition-colors border border-slate-200 dark:border-slate-700">
            <X className="w-5 h-5" />
          </Link>
          <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md px-4 py-2 rounded-full shadow-sm border border-slate-200 dark:border-slate-700 font-bold text-sm">
            Order #{id}
          </div>
        </div>
      </header>

      <main className="pt-24 pb-8 px-4 max-w-3xl mx-auto">
        {/* Order Status Card */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 mb-6 border border-primary/10">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mb-4">
              {status === 'delivered' ? (
                <Check className="w-8 h-8 text-primary" />
              ) : (
                <svg className="w-8 h-8 text-primary" fill="currentColor" viewBox="0 0 24 24"><path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z"/></svg>
              )}
            </div>
            <h1 className="text-2xl font-black mb-2">
              {status === 'preparing' ? 'Preparing Your Order' : 
               status === 'ready' ? 'Ready for Pickup' :
               status === 'out_for_delivery' ? 'On the Way' :
               status === 'delivered' ? 'Delivered' : 'Order Confirmed'}
            </h1>
            <p className="text-slate-500 dark:text-slate-400">
              Estimated delivery: {new Date(estimatedDelivery).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>

          {/* Progress Steps */}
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
        </div>

        {/* Delivery Info */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 mb-6 border border-primary/10">
          <h2 className="text-lg font-bold mb-4">Delivery Details</h2>
          <div className="flex items-start gap-4">
            <User className="w-5 h-5 text-primary" />
            <div>
              <p className="font-medium">{customerName}</p>
              <p className="text-slate-500 dark:text-slate-400 text-sm">{deliveryAddress}</p>
            </div>
          </div>
        </div>

        {/* Order Items */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 mb-6 border border-primary/10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold">Order Items</h2>
            <span className="text-sm text-slate-500">#{id}</span>
          </div>
          <div className="space-y-3">
            {items.map((item, index) => (
              <div key={index} className="flex items-center gap-3">
                <div 
                  className="w-12 h-12 rounded-lg bg-center bg-cover"
                  style={{ backgroundImage: `url("${item.image}")` }}
                />
                <div className="flex-1">
                  <p className="font-medium">{item.name}</p>
                  <p className="text-sm text-slate-500">Qty: {item.quantity}</p>
                </div>
                <p className="font-medium">${(parseFloat(item.price.replace('$', '')) * item.quantity).toFixed(2)}</p>
              </div>
            ))}
          </div>
          <div className="border-t border-slate-200 dark:border-slate-700 mt-4 pt-4 flex justify-between">
            <span className="font-bold">Total</span>
            <span className="font-bold text-primary">{total}</span>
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

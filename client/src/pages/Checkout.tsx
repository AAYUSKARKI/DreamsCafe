import { Link, useNavigate } from 'react-router-dom';
import { Header, CartStatusBar } from '../components';
import { mockOrder } from '../data/mockData';
import { useState } from 'react';
import { MapPin, Minus, Plus, CreditCard, QrCode } from 'lucide-react';

export default function Checkout() {
  const { items: initialItems, subtotal: initialSubtotal, tax, delivery, total, customerName, deliveryAddress } = mockOrder;
  const [items, setItems] = useState(initialItems);
  const navigate = useNavigate();

  const handleQuantityChange = (index: number, delta: number) => {
    setItems(prev => prev.map((item, i) => {
      if (i === index) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const subtotal = items.reduce((acc, item) => acc + parseFloat(item.price.replace('$', '')) * item.quantity, 0);
  const deliveryFee = '$0.00';
  const totalValue = subtotal;

  return (
    <div className="bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-slate-100 min-h-screen">
      <Header variant="checkout" />
      
      <main className="max-w-3xl mx-auto px-4 py-8 pb-32">
        <h1 className="text-2xl font-black mb-6">Review Order</h1>

        {/* Delivery Address */}
        <section className="mb-8">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-primary/10">
            <div className="flex items-center gap-2 mb-4">
              <MapPin className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-bold">Delivery Address</h2>
            </div>
            <p className="text-slate-600 dark:text-slate-300">{customerName}</p>
            <p className="text-slate-500 dark:text-slate-400">{deliveryAddress}</p>
            <button className="mt-3 text-primary text-sm font-semibold hover:underline flex items-center gap-1">
              <span className="text-xs">✎</span> Change Address
            </button>
          </div>
        </section>

        {/* Order Items */}
        <section className="mb-8">
          <h2 className="text-lg font-bold mb-4">Order Items</h2>
          <div className="space-y-4">
            {items.map((item, index) => (
              <div key={index} className="flex gap-4 bg-white dark:bg-slate-800 rounded-2xl p-4 border border-primary/10">
                <div 
                  className="w-20 h-20 rounded-xl bg-center bg-cover flex-shrink-0"
                  style={{ backgroundImage: `url("${item.image}")` }}
                />
                <div className="flex-1">
                  <h3 className="font-bold">{item.name}</h3>
                  {item.options && (
                    <p className="text-sm text-slate-500 dark:text-slate-400">{item.options}</p>
                  )}
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    <button 
                      onClick={() => handleQuantityChange(index, -1)}
                      className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500 mr-2"
                      disabled={item.quantity <= 1}
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    {item.quantity}
                    <button 
                      onClick={() => handleQuantityChange(index, 1)}
                      className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500 ml-2"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </p>
                </div>
                <p className="font-bold text-primary">${(parseFloat(item.price.replace('$', '')) * item.quantity).toFixed(2)}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Order Summary */}
        <section className="mb-8">
          <h2 className="text-lg font-bold mb-4">Order Summary</h2>
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-primary/10 space-y-3">
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-300">Subtotal</span>
              <span className="font-medium">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-300">Delivery</span>
              <span className="font-medium text-green-600">Free</span>
            </div>
            <div className="border-t border-slate-200 dark:border-slate-700 pt-3 flex justify-between">
              <span className="font-bold text-lg">Total</span>
              <span className="font-bold text-lg text-primary">${totalValue.toFixed(2)}</span>
            </div>
          </div>
        </section>

        {/* Payment Method */}
        <section className="mb-8">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-primary/10">
            <div className="flex items-center gap-2 mb-4">
              <CreditCard className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-bold">Payment Method</h2>
            </div>
            
            {/* QR Code Option */}
            <div className="flex items-center gap-3 p-3 border border-primary rounded-xl bg-primary/5 mb-3 cursor-pointer" onClick={() => navigate('/track')}>
              <QrCode className="w-5 h-5 text-primary" />
              <span className="font-medium">Pay with QR Code</span>
            </div>
            
            {/* Cash on Delivery Option */}
            <div className="flex items-center gap-3 p-3 border border-slate-200 dark:border-slate-600 rounded-xl hover:border-primary cursor-pointer" onClick={() => navigate('/track')}>
              <CreditCard className="w-5 h-5" />
              <span className="font-medium">Cash on Delivery</span>
            </div>
          </div>
        </section>

        {/* Place Order Button */}
        <Link 
          to="/track"
          className="block w-full bg-primary text-background-dark font-black text-lg py-4 rounded-xl text-center hover:opacity-90 transition-opacity"
        >
          Place Order • ${totalValue.toFixed(2)}
        </Link>
      </main>

      <CartStatusBar itemCount={items.reduce((acc, item) => acc + item.quantity, 0)} total={`$${totalValue.toFixed(2)}`} />
    </div>
  );
}

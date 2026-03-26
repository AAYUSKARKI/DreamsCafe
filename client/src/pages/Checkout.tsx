import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Header, CartStatusBar } from '../components';
import { useCreateOrder, useIsAuthenticated } from '../hooks';
import { useCart } from '../context/CartContext';
import { MapPin, Minus, Plus, CreditCard, QrCode, Loader2, Trash2, AlertCircle } from 'lucide-react';
import type { OrderItemRequest, PaymentMethod } from '../types';

export default function Checkout() {
  const { items: cartItems, subtotal, updateQuantity, removeFromCart, itemCount } = useCart();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [orderNote, setOrderNote] = useState('');
  const [selectedPayment, setSelectedPayment] = useState<'qr' | 'cash' | null>(null);
  const [errors, setErrors] = useState<{ phone?: string; address?: string }>({});
  
  const navigate = useNavigate();
  const isAuthenticated = useIsAuthenticated();
  const createOrder = useCreateOrder();

 
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/checkout' } });
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (itemCount === 0 && !createOrder.isPending) {
      navigate('/menu');
    }
  }, [itemCount, navigate, createOrder.isPending]);

 
  const items = cartItems;
  const totalValue = subtotal;

  const handleQuantityChange = (itemId: string, delta: number) => {
    const item = items.find(i => i.id === itemId);
    if (item) {
      const newQty = item.quantity + delta;
      if (newQty <= 0) {
        removeFromCart(itemId);
      } else {
        updateQuantity(itemId, newQty);
      }
    }
  };

  const handlePlaceOrder = async () => {
    // Clear previous errors
    setErrors({});

    // Validate phone number
    if (!phone.trim()) {
      setErrors(prev => ({ ...prev, phone: 'Phone number is required' }));
      return;
    }
    
    // Check if phone contains only numbers, spaces, dashes, plus sign, and parentheses
    const phoneRegex = /^[+]?[\d\s\-()]+$/;
    if (!phoneRegex.test(phone)) {
      setErrors(prev => ({ ...prev, phone: 'Please enter a valid phone number (numbers only)' }));
      return;
    }

    // Check if phone has at least some digits
    const digitsOnly = phone.replace(/[^0-9]/g, '');
    if (digitsOnly.length < 7 || digitsOnly.length > 15) {
      setErrors(prev => ({ ...prev, phone: 'Phone number must be between 7 and 15 digits' }));
      return;
    }

    // Validate address
    if (!address.trim()) {
      setErrors(prev => ({ ...prev, address: 'Delivery address is required' }));
      return;
    }

    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/checkout' } });
      return;
    }

    // Convert cart items to order items format
    const orderItems: OrderItemRequest[] = items.map(item => ({
      menuItemId: item.id,
      quantity: item.quantity,
    }));

    try {
      const orderData = {
        phone,
        address,
        orderNote: orderNote || undefined,
        paymentMethod,
        items: orderItems,
      };

      const response = await createOrder.mutateAsync(orderData);
      

      if (response && response.id) {
        navigate(`/track/${response.id}`, { state: { from: '/checkout' } });
      } else {
        navigate('/orders', { state: { error: 'Order creation failed. Please try again.' } });
      }
    } catch (error) {
      console.error('Failed to create order:', error);
      navigate('/orders', { state: { error: 'Failed to place order. Please try again.' } });
    }
  };

  const handlePaymentSelect = (method: 'qr' | 'cash') => {
    setSelectedPayment(method);
    setPaymentMethod(method === 'qr' ? 'KHALTI' : 'CASH');
  };


  if (!isAuthenticated) {
    return (
      <div className="bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-slate-100 min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-slate-100 min-h-screen">
      <Header variant="checkout" />
      
      <main className="max-w-3xl mx-auto px-4 py-8 pb-32">
        <h1 className="text-2xl font-black mb-6">Review Order</h1>

        {/* Delivery Address Form */}
        <section className="mb-8">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-primary/10">
            <div className="flex items-center gap-2 mb-4">
              <MapPin className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-bold">Delivery Address</h2>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (errors.phone) setErrors(prev => ({ ...prev, phone: undefined }));
                  }}
                  placeholder="+977-98XXXXXXXX"
                  className={`w-full px-4 py-2 rounded-lg border bg-white dark:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-primary ${
                    errors.phone ? 'border-red-500 dark:border-red-500' : 'border-slate-300 dark:border-slate-600'
                  }`}
                />
                {errors.phone && (
                  <p className="mt-1 text-sm text-red-500 dark:text-red-400 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {errors.phone}
                  </p>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Delivery Address
                </label>
                <textarea
                  value={address}
                  onChange={(e) => {
                    setAddress(e.target.value);
                    if (errors.address) setErrors(prev => ({ ...prev, address: undefined }));
                  }}
                  placeholder="Enter your delivery address"
                  rows={2}
                  className={`w-full px-4 py-2 rounded-lg border bg-white dark:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-primary resize-none ${
                    errors.address ? 'border-red-500 dark:border-red-500' : 'border-slate-300 dark:border-slate-600'
                  }`}
                />
                {errors.address && (
                  <p className="mt-1 text-sm text-red-500 dark:text-red-400 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {errors.address}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Order Note (Optional)
                </label>
                <textarea
                  value={orderNote}
                  onChange={(e) => setOrderNote(e.target.value)}
                  placeholder="Any special instructions..."
                  rows={2}
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Order Items */}
        <section className="mb-8">
          <h2 className="text-lg font-bold mb-4">Order Items</h2>
          <div className="space-y-4">
            {items.map((item) => (
              <div key={item.id} className="flex gap-4 bg-white dark:bg-slate-800 rounded-2xl p-4 border border-primary/10">
                <div 
                  className="w-20 h-20 rounded-xl bg-center bg-cover flex-shrink-0"
                  style={{ backgroundImage: `url("${item.image}")` }}
                />
                <div className="flex-1">
                  <h3 className="font-bold">{item.name}</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 flex items-center">
                    <button 
                      onClick={() => handleQuantityChange(item.id, -1)}
                      className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500 mr-2"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    {item.quantity}
                    <button 
                      onClick={() => handleQuantityChange(item.id, 1)}
                      className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500 ml-2"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <p className="font-bold text-primary">Rs {(parseFloat(item.price.replace('Rs ', '')) * item.quantity).toFixed(2)}</p>
                  <button 
                    onClick={() => removeFromCart(item.id)}
                    className="p-1 text-red-500 hover:text-red-700 transition-colors"
                    title="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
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
              <span className="font-medium">Rs {subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-300">Delivery</span>
              <span className="font-medium text-green-600">Free</span>
            </div>
            <div className="border-t border-slate-200 dark:border-slate-700 pt-3 flex justify-between">
              <span className="font-bold text-lg">Total</span>
              <span className="font-bold text-lg text-primary">Rs {totalValue.toFixed(2)}</span>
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
            <div 
              className={`flex items-center gap-3 p-3 border rounded-xl mb-3 cursor-pointer transition-colors ${selectedPayment === 'qr' ? 'border-primary bg-primary/5' : 'border-primary/20'}`}
              onClick={() => handlePaymentSelect('qr')}
            >
              <QrCode className="w-5 h-5 text-primary" />
              <span className="font-medium">Pay with QR Code (Khalti/eseWa)</span>
            </div>
            
            {/* Cash on Delivery Option */}
            <div 
              className={`flex items-center gap-3 p-3 border rounded-xl cursor-pointer transition-colors ${selectedPayment === 'cash' ? 'border-primary bg-primary/5' : 'border-slate-200 dark:border-slate-600'}`}
              onClick={() => handlePaymentSelect('cash')}
            >
              <CreditCard className="w-5 h-5" />
              <span className="font-medium">Cash on Delivery</span>
            </div>
          </div>
        </section>

        {/* Place Order Button */}
        <button 
          onClick={handlePlaceOrder}
          disabled={createOrder.isPending}
          className="block w-full bg-primary text-background-dark font-black text-lg py-4 rounded-xl text-center hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {createOrder.isPending ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Processing...
            </>
          ) : (
            `Place Order • Rs ${totalValue.toFixed(2)}`
          )}
        </button>
      </main>

      <CartStatusBar />
    </div>
  );
}

import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMyOrders, useIsAuthenticated } from '../hooks';
import { Header } from '../components';
import { SeoHead } from '../components/SeoHead';
import { Package, Clock, ChevronRight, Loader2, ShoppingBag } from 'lucide-react';
import type { OrderStatus } from '../types';

// Map server order status to display status
const statusMap: Record<OrderStatus, { label: string; color: string }> = {
  PENDING: { label: 'Pending', color: 'bg-yellow-100 text-yellow-800' },
  CONFIRMED: { label: 'Confirmed', color: 'bg-blue-100 text-blue-800' },
  PREPARING: { label: 'Preparing', color: 'bg-orange-100 text-orange-800' },
  ON_THE_WAY: { label: 'On the Way', color: 'bg-purple-100 text-purple-800' },
  COMPLETED: { label: 'Delivered', color: 'bg-green-100 text-green-800' },
  CANCELLED: { label: 'Cancelled', color: 'bg-red-100 text-red-800' },
};

const getStatusInfo = (status: OrderStatus) => {
  return statusMap[status] || { label: status, color: 'bg-gray-100 text-gray-800' };
};

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export default function Orders() {
  const navigate = useNavigate();
  const isAuthenticated = useIsAuthenticated();
  const { data: orders, isLoading, error } = useMyOrders();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/orders' } });
    }
  }, [isAuthenticated, navigate]);

  const seoMeta = (
    <SeoHead
      title="My Orders — Dreams Cafe"
      description="View and track your Dreams Cafe orders."
      canonicalPath="/orders"
      noindex
    />
  );

  // Don't render anything while checking auth or loading
  if (!isAuthenticated || isLoading) {
    return (
      <div className="bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-slate-100 min-h-screen flex items-center justify-center">
        {seoMeta}
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-slate-100 min-h-screen">
      {seoMeta}
      <Header variant="menu" />

      <main className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-black mb-6">My Orders</h1>

        {error ? (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 text-center">
            <p className="text-red-600 dark:text-red-400">Failed to load orders. Please try again.</p>
          </div>
        ) : !orders || orders.length === 0 ? (
          <div className="text-center py-12">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full mb-4">
              <ShoppingBag className="w-8 h-8 text-slate-400" />
            </div>
            <h2 className="text-xl font-bold mb-2">No orders yet</h2>
            <p className="text-slate-500 dark:text-slate-400 mb-6">You haven&apos;t placed any orders yet.</p>
            <Link
              to="/menu"
              className="inline-block bg-primary text-background-dark font-bold px-6 py-3 rounded-full hover:opacity-90 transition-opacity"
            >
              Browse Menu
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const statusInfo = getStatusInfo(order.status as OrderStatus);
              return (
                <Link
                  key={order.id}
                  to={`/track/${order.id}`}
                  className="block bg-white dark:bg-slate-800 rounded-2xl p-4 border border-primary/10 hover:border-primary/30 transition-colors"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold">Order #{order.shortId}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${statusInfo.color}`}>
                          {statusInfo.label}
                        </span>
                      </div>
                      <p className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatDate(order.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 text-primary">
                      <ChevronRight className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Package className="w-4 h-4 text-slate-400" />
                      <span className="text-sm text-slate-600 dark:text-slate-300">
                        {order.items.length} {order.items.length === 1 ? 'item' : 'items'}
                      </span>
                    </div>
                    <span className="font-bold text-primary">
                      Rs {parseFloat(order.grandTotal).toFixed(2)}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
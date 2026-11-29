import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { CheckCircle2, Package } from 'lucide-react';
import { api, extractErrorMessage, formatCurrency } from '../api/client';
import StatusBadge from '../components/StatusBadge';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const location = useLocation();

  const fetchOrders = () => {
    setLoading(true);
    api
      .get('/orders/my-orders')
      .then((res) => setOrders(res.data.data))
      .catch((err) => setError(extractErrorMessage(err, 'Failed to load orders')))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleCancelOrder = async (orderId) => {
    try {
      await api.patch(`/orders/${orderId}/cancel`);
      fetchOrders();
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not cancel order'));
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-slate-900">My Orders</h1>

      {location.state?.orderSuccess && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
          <CheckCircle2 className="h-4 w-4" />
          Order placed successfully! Track vendor fulfillment below.
        </div>
      )}

      {error && (
        <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <p className="mt-8 text-sm text-slate-500">Loading your orders...</p>
      ) : orders.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Package className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-slate-700">You have not placed any orders yet.</p>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {orders.map((order) => (
            <div key={order._id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <span className="text-sm font-bold text-slate-900">{order.orderNumber}</span>
                  <span className="ml-3 text-xs text-slate-500">
                    {new Date(order.createdAt).toLocaleDateString('en-IN', {
                      dateStyle: 'medium',
                    })}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={order.paymentStatus} />
                  <StatusBadge status={order.status} />
                  {order.status === 'Pending' && (
                    <button
                      type="button"
                      onClick={() => handleCancelOrder(order._id)}
                      className="rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-3 divide-y divide-slate-100">
                {order.items.map((item) => (
                  <div key={item._id} className="flex items-center justify-between gap-4 py-2.5">
                    <div className="flex items-center gap-3">
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-12 w-12 rounded-lg object-cover bg-slate-100"
                      />
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{item.name}</p>
                        <p className="text-xs text-slate-500">
                          {item.seller?.sellerProfile?.storeName || 'Seller'} &middot; Qty: {item.quantity}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-slate-900">
                        {formatCurrency(item.price * item.quantity)}
                      </p>
                      <StatusBadge status={item.itemStatus} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                <span>
                  Deliver to: {order.shippingAddress.city}, {order.shippingAddress.state} ({order.paymentMethod})
                </span>
                <span className="text-sm font-bold text-slate-900">
                  Total: {formatCurrency(order.totalAmount)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

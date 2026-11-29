import { useEffect, useState } from 'react';
import { Check, ShieldCheck, Trash2, X } from 'lucide-react';
import { api, extractErrorMessage, formatCurrency } from '../api/client';
import StatusBadge from '../components/StatusBadge';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [tab, setTab] = useState('users');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAdminData = async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, usersRes, ordersRes, productsRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
        api.get('/admin/orders'),
        api.get('/products', { params: { limit: 100 } }),
      ]);
      setStats(statsRes.data.data);
      setUsers(usersRes.data.data);
      setOrders(ordersRes.data.data);
      setProducts(productsRes.data.data.products);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load admin console'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleApproveSeller = async (sellerId, isApproved) => {
    try {
      await api.patch(`/admin/sellers/${sellerId}/approve`, { isApproved });
      await loadAdminData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update seller approval'));
    }
  };

  const handleToggleUserStatus = async (userId, isActive) => {
    try {
      await api.patch(`/admin/users/${userId}/status`, { isActive });
      await loadAdminData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update user status'));
    }
  };

  const handleOrderStatus = async (orderId, status) => {
    try {
      await api.patch(`/admin/orders/${orderId}/status`, { status });
      await loadAdminData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update order status'));
    }
  };

  const handleRemoveProduct = async (productId) => {
    try {
      await api.delete(`/admin/products/${productId}`);
      await loadAdminData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to delete product'));
    }
  };

  if (loading) {
    return <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-slate-500">Loading Admin Console...</div>;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Platform Admin Console</h1>
          <p className="text-sm text-slate-500">Approve sellers, moderate catalog, and oversee platform orders</p>
        </div>
      </div>

      {error && (
        <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {stats && (
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Total Platform GMV</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{formatCurrency(stats.totalGMV)}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Users (Cust / Seller)</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {stats.totalUsers}{' '}
              <span className="text-xs font-medium text-slate-500">
                ({stats.totalCustomers}/{stats.totalSellers})
              </span>
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Pending Seller Approvals</p>
            <p className="mt-1 text-2xl font-bold text-amber-600">{stats.pendingSellers}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Total Orders / Products</p>
            <p className="mt-1 text-2xl font-bold text-indigo-600">
              {stats.totalOrders} / {stats.totalProducts}
            </p>
          </div>
        </div>
      )}

      <div className="mt-8 flex gap-2 border-b border-slate-200 overflow-x-auto">
        {[
          { key: 'users', label: `Users & Sellers (${users.length})` },
          { key: 'orders', label: `All Orders (${orders.length})` },
          { key: 'products', label: `Catalog Moderation (${products.length})` },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-semibold cursor-pointer ${
              tab === t.key
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'users' && (
        <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500">
              <tr>
                <th className="px-4 py-3">Name & Email</th>
                <th className="px-4 py-3">Role / Store</th>
                <th className="px-4 py-3">Account</th>
                <th className="px-4 py-3">Seller Approval</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{u.name}</p>
                    <p className="text-xs text-slate-500">{u.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold uppercase text-slate-700">
                      {u.role}
                    </span>
                    {u.sellerProfile?.storeName && (
                      <p className="mt-0.5 text-xs text-slate-500">{u.sellerProfile.storeName}</p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={u.isActive ? 'Active' : 'Suspended'} />
                  </td>
                  <td className="px-4 py-3">
                    {u.role === 'seller' ? (
                      <StatusBadge status={u.sellerProfile?.isApproved ? 'Approved' : 'Pending'} />
                    ) : (
                      <span className="text-xs text-slate-400">N/A</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    {u.role === 'seller' && (
                      <button
                        type="button"
                        onClick={() => handleApproveSeller(u.id, !u.sellerProfile?.isApproved)}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                          u.sellerProfile?.isApproved
                            ? 'border-amber-200 text-amber-700 hover:bg-amber-50'
                            : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        }`}
                      >
                        {u.sellerProfile?.isApproved ? (
                          <>
                            <X className="h-3.5 w-3.5" /> Revoke
                          </>
                        ) : (
                          <>
                            <Check className="h-3.5 w-3.5" /> Approve
                          </>
                        )}
                      </button>
                    )}
                    {u.role !== 'admin' && (
                      <button
                        type="button"
                        onClick={() => handleToggleUserStatus(u.id, !u.isActive)}
                        className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                      >
                        {u.isActive ? 'Suspend' : 'Activate'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'orders' && (
        <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500">
              <tr>
                <th className="px-4 py-3">Order #</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Override Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((o) => (
                <tr key={o._id}>
                  <td className="px-4 py-3 font-bold text-slate-900">{o.orderNumber}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">{o.customer?.name}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">{o.items.length} item(s)</td>
                  <td className="px-4 py-3 font-semibold">{formatCurrency(o.totalAmount)}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={o.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <select
                      value={o.status}
                      onChange={(e) => handleOrderStatus(o._id, e.target.value)}
                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium"
                    >
                      {['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'products' && (
        <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Store</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3 text-right">Moderation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((p) => (
                <tr key={p._id}>
                  <td className="px-4 py-3 font-semibold text-slate-900">{p.name}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {p.seller?.sellerProfile?.storeName || p.seller?.name}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">{p.category}</td>
                  <td className="px-4 py-3 font-semibold">{formatCurrency(p.price)}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleRemoveProduct(p._id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

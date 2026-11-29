import { useEffect, useState } from 'react';
import { AlertTriangle, Edit3, PackageCheck, Plus, Trash2 } from 'lucide-react';
import { api, extractErrorMessage, formatCurrency } from '../api/client';
import StatusBadge from '../components/StatusBadge';

const CATEGORIES = ['Electronics', 'Fashion', 'Home & Living', 'Books', 'Accessories', 'Sports'];
const EMPTY_FORM = {
  name: '',
  description: '',
  price: '',
  compareAtPrice: '',
  category: 'Electronics',
  stock: '',
  imageUrl: '',
};

export default function SellerDashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [tab, setTab] = useState('products');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [dashRes, prodRes, ordRes] = await Promise.all([
        api.get('/seller/dashboard'),
        api.get('/seller/products'),
        api.get('/seller/orders'),
      ]);
      setDashboard(dashRes.data.data);
      setProducts(prodRes.data.data);
      setOrders(ordRes.data.data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load seller portal'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  };

  const openEdit = (product) => {
    setEditingId(product._id);
    setForm({
      name: product.name,
      description: product.description,
      price: String(product.price),
      compareAtPrice: product.compareAtPrice ? String(product.compareAtPrice) : '',
      category: product.category,
      stock: String(product.stock),
      imageUrl: product.imageUrl || '',
    });
    setShowForm(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    const payload = {
      name: form.name,
      description: form.description,
      price: Number(form.price),
      compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : null,
      category: form.category,
      stock: Number(form.stock),
      imageUrl: form.imageUrl.trim(),
    };
    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
      } else {
        await api.post('/products', payload);
      }
      setShowForm(false);
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to save product'));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    try {
      await api.delete(`/products/${id}`);
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to delete product'));
    }
  };

  const handleItemStatus = async (orderId, itemId, itemStatus) => {
    try {
      await api.patch(`/seller/orders/${orderId}/items/${itemId}`, { itemStatus });
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update item status'));
    }
  };

  if (loading) {
    return <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-slate-500">Loading Seller Portal...</div>;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {dashboard?.storeName || 'Seller Portal'}
          </h1>
          <p className="text-sm text-slate-500">Manage your catalog, inventory, and order fulfillment</p>
        </div>
        {dashboard?.isApproved && (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add Product
          </button>
        )}
      </div>

      {!dashboard?.isApproved && (
        <div className="mt-5 flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600" />
          <span>
            Your seller store is currently <strong>pending Admin approval</strong>. An Administrator must approve your store before you can publish products.
          </span>
        </div>
      )}

      {error && (
        <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {dashboard && (
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Total Revenue</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {formatCurrency(dashboard.stats.totalRevenue)}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Active Products</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{dashboard.stats.totalProducts}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Pending Fulfillments</p>
            <p className="mt-1 text-2xl font-bold text-indigo-600">
              {dashboard.stats.pendingFulfillments}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Low Stock Alerts (&le;5)</p>
            <p className="mt-1 text-2xl font-bold text-amber-600">
              {dashboard.stats.lowStockCount}
            </p>
          </div>
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSaveProduct}
          className="mt-6 rounded-2xl border border-indigo-200 bg-white p-6 shadow-sm"
        >
          <h2 className="text-lg font-bold text-slate-900">
            {editingId ? 'Edit Product' : 'Add New Product'}
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-slate-700">Product Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700">Category *</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700">Price (INR) *</label>
              <input
                type="number"
                required
                min="1"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700">Compare-at Price (Optional)</label>
              <input
                type="number"
                min="0"
                value={form.compareAtPrice}
                onChange={(e) => setForm({ ...form, compareAtPrice: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700">Stock Quantity *</label>
              <input
                type="number"
                required
                min="0"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700">Image URL (Optional)</label>
              <input
                type="url"
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                placeholder="https://images.unsplash.com/..."
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-slate-700">Description *</label>
              <textarea
                rows={3}
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              {saving ? 'Saving...' : editingId ? 'Update Product' : 'Publish Product'}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="mt-8 flex gap-2 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setTab('products')}
          className={`border-b-2 px-4 py-2.5 text-sm font-semibold cursor-pointer ${
            tab === 'products'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          My Products ({products.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('orders')}
          className={`border-b-2 px-4 py-2.5 text-sm font-semibold cursor-pointer ${
            tab === 'orders'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Order Fulfillment ({orders.length})
        </button>
      </div>

      {tab === 'products' ? (
        <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((prod) => (
                <tr key={prod._id} className="hover:bg-slate-50/50">
                  <td className="px-4 py-3 font-medium text-slate-900">{prod.name}</td>
                  <td className="px-4 py-3 text-slate-600">{prod.category}</td>
                  <td className="px-4 py-3 font-semibold">{formatCurrency(prod.price)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        prod.stock <= 5
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {prod.stock}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => openEdit(prod)}
                      className="mr-2 inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(prod._id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                    No products listed yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          {orders.map((order) => (
            <div key={order._id} className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <span className="text-sm font-bold text-slate-900">{order.orderNumber}</span>
                  <span className="ml-3 text-xs text-slate-500">
                    Customer: {order.customer?.name} ({order.shippingAddress?.city})
                  </span>
                </div>
                <span className="text-sm font-bold text-indigo-600">
                  Your Payout: {formatCurrency(order.sellerSubtotal)}
                </span>
              </div>
              <div className="mt-3 divide-y divide-slate-100">
                {order.items.map((item) => (
                  <div key={item._id} className="flex flex-wrap items-center justify-between gap-3 py-2.5">
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        {item.name} &times; {item.quantity}
                      </p>
                      <p className="text-xs text-slate-500">{formatCurrency(item.price * item.quantity)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={item.itemStatus} />
                      {item.itemStatus !== 'Cancelled' && item.itemStatus !== 'Delivered' && (
                        <select
                          value={item.itemStatus}
                          onChange={(e) => handleItemStatus(order._id, item._id, e.target.value)}
                          className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Confirmed">Confirmed</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Delivered">Delivered</option>
                        </select>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
          {orders.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              <PackageCheck className="mx-auto h-8 w-8 text-slate-300" />
              <p className="mt-2">No orders for your store yet.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

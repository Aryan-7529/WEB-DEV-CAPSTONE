import { Link } from 'react-router-dom';
import { ShoppingCart, Star, Store } from 'lucide-react';
import { formatCurrency } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const { user } = useAuth();

  const discount =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : 0;

  const storeName =
    product.seller?.sellerProfile?.storeName || product.seller?.name || 'Verified Store';

  const canBuy = !user || user.role === 'customer';

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md">
      <Link to={`/products/${product._id}`} className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-slate-700 backdrop-blur">
          {product.category}
        </span>
        {discount > 0 && (
          <span className="absolute right-3 top-3 rounded-full bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white">
            -{discount}%
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1.5 flex items-center justify-between text-xs text-slate-500">
          <span className="inline-flex items-center gap-1 truncate">
            <Store className="h-3.5 w-3.5 text-indigo-500" />
            {storeName}
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-amber-600">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {product.ratingsCount > 0 ? `${product.ratingsAverage} (${product.ratingsCount})` : 'New'}
          </span>
        </div>

        <Link
          to={`/products/${product._id}`}
          className="line-clamp-2 text-base font-semibold text-slate-900 hover:text-indigo-600"
        >
          {product.name}
        </Link>

        <p className="mt-1 line-clamp-2 text-xs text-slate-500">{product.description}</p>

        <div className="mt-auto pt-4 flex items-center justify-between gap-2">
          <div>
            <span className="text-lg font-bold text-slate-900">{formatCurrency(product.price)}</span>
            {product.compareAtPrice > product.price && (
              <span className="ml-2 text-xs text-slate-400 line-through">
                {formatCurrency(product.compareAtPrice)}
              </span>
            )}
          </div>

          {canBuy && (
            <button
              type="button"
              disabled={product.stock === 0}
              onClick={() => addItem(product, 1)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300 transition-colors cursor-pointer"
            >
              <ShoppingCart className="h-3.5 w-3.5" />
              {product.stock === 0 ? 'Sold Out' : 'Add'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

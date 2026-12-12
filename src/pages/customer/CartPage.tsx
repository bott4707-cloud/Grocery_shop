import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Store, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatINR, makeSvgFallback } from '../../utils/format';

export const CartPage: React.FC = () => {
  const { cart, stores, updateCartQuantity, removeFromCart } = useApp();
  const navigate = useNavigate();

  const grouped = new Map<string, typeof cart>();
  cart.forEach((item) => {
    const list = grouped.get(item.product.storeId) || [];
    list.push(item);
    grouped.set(item.product.storeId, list);
  });

  const subtotal = cart.reduce((sum, i) => sum + i.product.sellingPrice * i.quantity, 0);
  const savings = cart.reduce(
    (sum, i) =>
      sum + Math.max(0, i.product.originalPrice - i.product.sellingPrice) * i.quantity,
    0
  );

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-[#168A55] flex items-center justify-center mx-auto">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-display font-bold text-[#172B4D]">Your cart is empty</h1>
        <p className="text-sm text-slate-500">
          Add items from neighborhood stores to choose between Home Delivery or Store Pickup.
        </p>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#168A55] text-white font-semibold text-sm hover:bg-[#116B45]"
        >
          Start Shopping <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#172B4D]">
          Shopping Cart ({cart.reduce((s, i) => s + i.quantity, 0)} items)
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Items are grouped by local shop so you can pick Delivery or Store Pickup per shop at checkout.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Grouped Store Carts */}
        <div className="lg:col-span-8 space-y-4">
          {Array.from(grouped.entries()).map(([storeId, items]) => {
            const store = stores.find((s) => s.id === storeId);
            const storeSubtotal = items.reduce(
              (s, i) => s + i.product.sellingPrice * i.quantity,
              0
            );
            return (
              <div
                key={storeId}
                className="bg-white rounded-2xl border border-[#E4EBE6] overflow-hidden shadow-xs"
              >
                <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                  <Link
                    to={`/store/${storeId}`}
                    className="flex items-center gap-2 font-bold text-sm text-[#172B4D] hover:text-[#168A55]"
                  >
                    <Store className="w-4 h-4 text-[#168A55]" />
                    <span>{store?.name || items[0].product.storeName}</span>
                  </Link>
                  <span className="text-xs font-semibold text-slate-500">
                    Shop Subtotal: <strong className="text-[#172B4D]">{formatINR(storeSubtotal)}</strong>
                  </span>
                </div>

                <div className="divide-y divide-slate-100">
                  {items.map(({ product, quantity }) => (
                    <div key={product.id} className="p-4 sm:p-5 flex gap-4 items-center">
                      <Link
                        to={`/product/${product.id}`}
                        className="w-20 h-20 rounded-xl bg-slate-100 overflow-hidden shrink-0"
                      >
                        <img
                          src={product.images[0] || makeSvgFallback(product.name)}
                          alt={product.name}
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src = makeSvgFallback(product.name);
                          }}
                          className="w-full h-full object-cover"
                        />
                      </Link>

                      <div className="flex-1 min-w-0">
                        <Link
                          to={`/product/${product.id}`}
                          className="font-semibold text-sm text-[#172B4D] hover:text-[#168A55] line-clamp-1"
                        >
                          {product.name}
                        </Link>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {product.brand} • SKU: {product.sku}
                        </div>
                        <div className="flex items-baseline gap-2 mt-1.5">
                          <span className="font-bold text-base text-[#172B4D]">
                            {formatINR(product.sellingPrice)}
                          </span>
                          {product.originalPrice > product.sellingPrice && (
                            <span className="text-xs text-slate-400 line-through">
                              {formatINR(product.originalPrice)}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row items-end sm:items-center gap-3">
                        <div className="flex items-center border border-[#E4EBE6] rounded-xl">
                          <button
                            onClick={() => updateCartQuantity(product.id, quantity - 1)}
                            className="p-2 text-slate-600 hover:text-[#172B4D] cursor-pointer"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-3 text-xs font-bold">{quantity}</span>
                          <button
                            onClick={() => updateCartQuantity(product.id, quantity + 1)}
                            className="p-2 text-slate-600 hover:text-[#172B4D] cursor-pointer"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          onClick={() => removeFromCart(product.id)}
                          className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary */}
        <div className="lg:col-span-4">
          <div className="bg-white rounded-2xl border border-[#E4EBE6] p-6 space-y-4 sticky top-24 shadow-xs">
            <h2 className="font-display font-bold text-lg text-[#172B4D]">Order Summary</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Items Subtotal</span>
                <span className="font-semibold text-[#172B4D]">{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-emerald-700">
                <span>Total Savings</span>
                <span className="font-semibold">−{formatINR(savings)}</span>
              </div>
              <div className="flex justify-between text-slate-500 text-xs">
                <span>Delivery / Pickup</span>
                <span>Selected per shop at checkout</span>
              </div>
            </div>
            <div className="border-t border-slate-100 pt-3 flex justify-between items-center">
              <span className="font-bold text-[#172B4D]">Estimated Total</span>
              <span className="text-xl font-display font-extrabold text-[#172B4D]">
                {formatINR(subtotal)}
              </span>
            </div>
            <button
              onClick={() => navigate('/checkout')}
              className="w-full py-3 rounded-xl bg-[#FF9F1C] hover:bg-[#E58C12] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              Proceed to Checkout <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

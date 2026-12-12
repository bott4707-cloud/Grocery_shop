import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Minus, Plus, ShoppingBasket, Store, Zap } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatINR, getDiscountPercent, makeSvgFallback } from '../../utils/format';

const GROCERY_TABS = [
  'All Groceries',
  'Organic Staples',
  'Fresh Produce',
  'Dairy & Bakery',
  'Spices & Oils',
  'Beauty & Wellness',
];

export const GroceryPage: React.FC = () => {
  const { products, stores, cart, addToCart, updateCartQuantity } = useApp();
  const [activeTab, setActiveTab] = useState('All Groceries');
  const [selectedStoreId, setSelectedStoreId] = useState('all');

  const groceryStores = useMemo(
    () => stores.filter((s) => s.category.includes('Grocer') || s.category.includes('Bakery')),
    [stores]
  );

  const groceryProducts = useMemo(() => {
    return products.filter((p) => {
      const isGroc =
        p.category === 'Groceries & Fresh' ||
        p.category === 'Artisan Bakery & Sweets' ||
        p.category === 'Beauty & Wellness';
      if (!isGroc || p.status === 'Suspended') return false;
      if (selectedStoreId !== 'all' && p.storeId !== selectedStoreId) return false;
      if (activeTab === 'All Groceries') return true;
      return p.subcategory === activeTab || p.category === activeTab;
    });
  }, [products, activeTab, selectedStoreId]);

  const cartTotal = cart.reduce((s, i) => s + i.product.sellingPrice * i.quantity, 0);
  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6 pb-24">
      {/* Blinkit-Inspired Express Header */}
      <div className="bg-gradient-to-r from-[#10264A] via-[#0E3572] to-[#0866E8] rounded-3xl p-6 sm:p-8 text-white flex flex-wrap items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF6B00] text-white text-xs font-bold">
            <Zap className="w-3.5 h-3.5" /> Quick Grocery Delivery (Illustrative 15–20 Mins)
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-extrabold">
            Daily Essentials & Fresh Groceries
          </h1>
          <p className="text-xs sm:text-sm text-sky-100">
            Shop fresh vegetables, dairy, organic staples, and bakery items from neighborhood kirana stores. Estimated delivery times are illustrative demo data.
          </p>
        </div>

        {/* Store Selector */}
        <div className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-2xl p-4 min-w-[240px] space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-sky-200 flex items-center gap-1.5">
            <Store className="w-3.5 h-3.5" /> Select Neighborhood Store
          </div>
          <select
            value={selectedStoreId}
            onChange={(e) => setSelectedStoreId(e.target.value)}
            className="w-full bg-white text-slate-900 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none"
          >
            <option value="all">All Nearby Grocery Stores</option>
            {groceryStores.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.city})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {GROCERY_TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`shrink-0 px-4 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
              activeTab === tab
                ? 'bg-[#0866E8] text-white border-[#0866E8]'
                : 'bg-white text-slate-700 border-slate-200 hover:border-[#0866E8]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Quick Grocery Grid with +/- Stepper */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {groceryProducts.map((product) => {
          const inCart = cart.find((c) => c.product.id === product.id);
          const discount = getDiscountPercent(product.originalPrice, product.sellingPrice);
          return (
            <div
              key={product.id}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col"
            >
              <Link to={`/product/${product.id}`} className="relative aspect-[4/3] bg-slate-100 block">
                <img
                  src={product.images[0] || makeSvgFallback(product.name)}
                  alt={product.name}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = makeSvgFallback(product.name);
                  }}
                  className="w-full h-full object-cover"
                />
                {discount > 0 && (
                  <span className="absolute top-2 left-2 bg-[#FF6B00] text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                    {discount}% OFF
                  </span>
                )}
                <span className="absolute bottom-2 left-2 bg-white/95 text-[#10264A] text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                  <Clock className="w-2.5 h-2.5 text-emerald-600" /> 15–20 mins
                </span>
              </Link>

              <div className="p-3 flex-1 flex flex-col justify-between space-y-2">
                <div>
                  <div className="text-[10px] font-semibold text-[#0866E8] truncate">
                    {product.storeName}
                  </div>
                  <Link
                    to={`/product/${product.id}`}
                    className="text-xs font-bold text-[#10264A] line-clamp-2 hover:text-[#0866E8] mt-0.5"
                  >
                    {product.name}
                  </Link>
                  <div className="text-[11px] mt-1 font-medium text-emerald-700">
                    {product.stock > 0 ? `${product.stock} available` : 'Out of stock'}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <div>
                    <div className="font-extrabold text-sm text-[#10264A]">
                      {formatINR(product.sellingPrice)}
                    </div>
                    {product.originalPrice > product.sellingPrice && (
                      <div className="text-[10px] text-slate-400 line-through">
                        {formatINR(product.originalPrice)}
                      </div>
                    )}
                  </div>

                  {inCart ? (
                    <div className="flex items-center bg-[#0866E8] text-white rounded-xl overflow-hidden">
                      <button
                        onClick={() => updateCartQuantity(product.id, inCart.quantity - 1)}
                        className="px-2 py-1.5 hover:bg-[#0652BC] cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2 text-xs font-bold">{inCart.quantity}</span>
                      <button
                        onClick={() => updateCartQuantity(product.id, inCart.quantity + 1)}
                        className="px-2 py-1.5 hover:bg-[#0652BC] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => addToCart(product, 1)}
                      disabled={product.stock <= 0}
                      className="px-3 py-1.5 rounded-xl border border-[#0866E8] text-[#0866E8] hover:bg-[#0866E8] hover:text-white text-xs font-bold transition-colors disabled:opacity-40 cursor-pointer"
                    >
                      ADD
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Floating Quick Checkout Bar */}
      {cartCount > 0 && (
        <div className="fixed bottom-16 md:bottom-5 left-1/2 -translate-x-1/2 z-40 bg-[#10264A] text-white px-5 py-3 rounded-2xl shadow-2xl border border-white/15 flex items-center gap-6">
          <div className="flex items-center gap-2.5 text-xs">
            <ShoppingBasket className="w-5 h-5 text-[#FF6B00]" />
            <div>
              <div className="font-bold">{cartCount} item(s) in Cart</div>
              <div className="text-sky-200">Subtotal: {formatINR(cartTotal)}</div>
            </div>
          </div>
          <Link
            to="/checkout"
            className="px-4 py-2 rounded-xl bg-[#FF6B00] hover:bg-[#E85F00] text-white text-xs font-bold flex items-center gap-1.5"
          >
            Quick Checkout <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
};

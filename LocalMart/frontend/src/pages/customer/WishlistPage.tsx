import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Search, ShoppingCart, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatINR, makeSvgFallback } from '../../utils/format';

export const WishlistPage: React.FC = () => {
  const { products, wishlist, addToCart, toggleWishlist } = useApp();
  const [query, setQuery] = useState('');

  const savedProducts = products.filter(
    (p) =>
      wishlist.includes(p.id) &&
      (!query.trim() || p.name.toLowerCase().includes(query.toLowerCase()))
  );

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center">
            <Heart className="w-5 h-5 fill-current" />
          </div>
          <div>
            <h1 className="text-2xl font-display font-bold text-[#172B4D]">
              My Wishlist ({savedProducts.length})
            </h1>
            <p className="text-xs sm:text-sm text-[#66756D]">
              Personal wishlist for your signed-in account. Move items to cart anytime.
            </p>
          </div>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search within wishlist..."
            className="w-full bg-white border border-[#E4EBE6] rounded-xl pl-10 pr-3.5 py-2 text-xs focus:outline-none focus:border-[#168A55]"
          />
        </div>
      </div>

      {savedProducts.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E4EBE6] p-12 text-center space-y-3">
          <Heart className="w-10 h-10 text-slate-300 mx-auto" />
          <div className="font-bold text-[#172B4D]">
            {query ? `No wishlist items match "${query}"` : 'Your wishlist is empty'}
          </div>
          <p className="text-sm text-[#66756D]">
            Tap the heart icon on any product to save it here.
          </p>
          <Link
            to="/products"
            className="inline-block px-5 py-2.5 rounded-xl bg-[#168A55] text-white text-sm font-semibold"
          >
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {savedProducts.map((p) => (
            <div
              key={p.id}
              className="bg-white rounded-2xl border border-[#E4EBE6] overflow-hidden shadow-xs flex flex-col"
            >
              <Link to={`/product/${p.id}`} className="aspect-[4/3] bg-slate-100 block">
                <img
                  src={p.images[0] || makeSvgFallback(p.name)}
                  alt={p.name}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = makeSvgFallback(p.name);
                  }}
                  className="w-full h-full object-cover"
                />
              </Link>
              <div className="p-3.5 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <div className="text-[11px] font-semibold text-[#168A55]">{p.storeName}</div>
                  <Link to={`/product/${p.id}`} className="font-bold text-sm text-[#172B4D] line-clamp-2 hover:text-[#168A55]">
                    {p.name}
                  </Link>
                  <div className="text-xs mt-1 font-semibold text-[#15803D]">
                    {p.stock > 0 ? 'In Stock' : 'Out of Stock'}
                  </div>
                </div>
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <div className="font-extrabold text-base text-[#172B4D]">
                    {formatINR(p.sellingPrice)}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        addToCart(p, 1);
                        toggleWishlist(p.id);
                      }}
                      disabled={p.stock <= 0}
                      className="flex-1 py-2 rounded-xl bg-[#168A55] hover:bg-[#116B45] disabled:bg-slate-200 text-white text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" /> Move to Cart
                    </button>
                    <button
                      onClick={() => toggleWishlist(p.id)}
                      className="p-2 rounded-xl border border-[#E4EBE6] text-slate-400 hover:text-[#DC2626] cursor-pointer"
                      aria-label="Remove from wishlist"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

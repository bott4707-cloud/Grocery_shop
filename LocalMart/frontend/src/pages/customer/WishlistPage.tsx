import React from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ProductCard } from '../../components/products/ProductCard';

export const WishlistPage: React.FC = () => {
  const { products, wishlist } = useApp();
  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center">
          <Heart className="w-5 h-5 fill-current" />
        </div>
        <div>
          <h1 className="text-2xl font-display font-bold text-[#172B4D]">
            My Wishlist ({savedProducts.length})
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Save local favorites and move them to your cart anytime.
          </p>
        </div>
      </div>

      {savedProducts.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E4EBE6] p-12 text-center space-y-3">
          <Heart className="w-10 h-10 text-slate-300 mx-auto" />
          <div className="font-bold text-[#172B4D]">Your wishlist is empty</div>
          <p className="text-sm text-slate-500">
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
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {savedProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
};

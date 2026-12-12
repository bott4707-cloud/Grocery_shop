import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Star, Store } from 'lucide-react';
import type { Product } from '../../types';
import { useApp } from '../../context/AppContext';
import { formatINR, getDiscountPercent, makeSvgFallback } from '../../utils/format';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart, toggleWishlist, wishlist } = useApp();
  const isWishlisted = wishlist.includes(product.id);
  const discount = getDiscountPercent(product.originalPrice, product.sellingPrice);
  const outOfStock = product.stock <= 0 || product.status !== 'Active';

  return (
    <div className="group bg-white rounded-2xl border border-[#E4EBE6]/80 shadow-xs hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex flex-col overflow-hidden">
      {/* Image Container */}
      <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
        <Link to={`/product/${product.id}`} className="block w-full h-full">
          <img
            src={product.images[0] || makeSvgFallback(product.name)}
            alt={product.name}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = makeSvgFallback(product.name);
            }}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </Link>

        {/* Discount / New Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1">
          {discount > 0 && (
            <span className="bg-[#FF9F1C] text-white text-[11px] font-bold px-2 py-0.5 rounded-full shadow-xs">
              {discount}% OFF
            </span>
          )}
          {product.isNewArrival && (
            <span className="bg-[#172B4D] text-white text-[10px] font-semibold px-2 py-0.5 rounded-full shadow-xs">
              NEW
            </span>
          )}
        </div>

        {/* Wishlist Toggle */}
        <button
          onClick={() => toggleWishlist(product.id)}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center shadow-sm transition-colors ${
            isWishlisted
              ? 'bg-rose-500 text-white'
              : 'bg-white/90 text-slate-600 hover:bg-white hover:text-rose-500'
          }`}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>

        {outOfStock && (
          <div className="absolute inset-0 bg-slate-900/45 flex items-center justify-center">
            <span className="bg-white text-slate-900 text-xs font-bold px-3 py-1 rounded-full">
              {product.status === 'Suspended' ? 'Unavailable' : 'Out of Stock'}
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-3.5 flex-1 flex flex-col">
        <Link
          to={`/store/${product.storeId}`}
          className="inline-flex items-center gap-1 text-[11px] font-medium text-[#168A55] hover:underline mb-1 truncate"
        >
          <Store className="w-3 h-3 shrink-0" />
          <span className="truncate">{product.storeName}</span>
        </Link>

        <Link
          to={`/product/${product.id}`}
          className="text-sm font-semibold text-[#172B4D] hover:text-[#168A55] line-clamp-2 leading-snug mb-2"
        >
          {product.name}
        </Link>

        {/* Rating */}
        <div className="flex items-center gap-1.5 mb-2.5">
          <span className="inline-flex items-center gap-0.5 bg-emerald-600 text-white text-[11px] font-bold px-1.5 py-0.5 rounded-md">
            {product.rating.toFixed(1)}
            <Star className="w-2.5 h-2.5 fill-current" />
          </span>
          <span className="text-xs text-slate-500">({product.reviewCount})</span>
        </div>

        {/* Price + Add button */}
        <div className="mt-auto pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
          <div>
            <div className="text-base font-bold text-[#172B4D] leading-none">
              {formatINR(product.sellingPrice)}
            </div>
            {product.originalPrice > product.sellingPrice && (
              <div className="text-xs text-slate-400 line-through mt-0.5">
                {formatINR(product.originalPrice)}
              </div>
            )}
          </div>

          <button
            onClick={() => addToCart(product, 1)}
            disabled={outOfStock}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-[#168A55] text-white hover:bg-[#116B45] disabled:bg-slate-200 disabled:text-slate-400 transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { BadgeCheck, Clock, MapPin, Phone, Star, Truck, Zap } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ProductCard } from '../../components/products/ProductCard';
import { makeSvgFallback } from '../../utils/format';

export const StoreDetailsPage: React.FC = () => {
  const { id } = useParams();
  const { stores, products, reviews } = useApp();

  const store = stores.find((s) => s.id === id);

  if (!store) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-3">
        <h1 className="text-2xl font-display font-bold text-[#172B4D]">Store not found</h1>
        <Link to="/" className="text-sm font-semibold text-[#168A55] hover:underline">
          ← Return Home
        </Link>
      </div>
    );
  }

  const storeProducts = products.filter(
    (p) => p.storeId === store.id && p.status !== 'Suspended'
  );
  const storeReviews = reviews.filter((r) => r.storeId === store.id);

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Store Banner Header */}
      <div className="bg-white rounded-3xl border border-[#E4EBE6] overflow-hidden shadow-xs">
        <div className="h-44 sm:h-56 bg-slate-200 relative">
          <img
            src={store.banner}
            alt={store.name}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = makeSvgFallback(store.name);
            }}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="p-6 sm:p-8 flex flex-col md:flex-row md:items-end justify-between gap-6 -mt-12 relative">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4">
            <img
              src={store.logo}
              alt={store.name}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = makeSvgFallback(store.name);
              }}
              className="w-24 h-24 rounded-2xl object-cover border-4 border-white shadow-lg bg-white"
            />
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#172B4D]">
                  {store.name}
                </h1>
                {store.isVerified && (
                  <span className="inline-flex items-center gap-1 bg-emerald-50 text-[#168A55] text-xs font-bold px-2.5 py-0.5 rounded-full">
                    <BadgeCheck className="w-3.5 h-3.5" /> Verified Seller
                  </span>
                )}
              </div>
              <p className="text-sm text-slate-600 max-w-2xl">{store.description}</p>
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#FF9F1C]" /> {store.address}, {store.city}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-[#168A55]" /> {store.openHours}
                </span>
                <span className="flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-emerald-600" /> {store.phone}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-2.5 text-center">
              <div className="text-lg font-extrabold text-amber-700 flex items-center justify-center gap-1">
                {store.rating} <Star className="w-4 h-4 fill-current" />
              </div>
              <div className="text-[11px] text-amber-700">{store.reviewCount} reviews</div>
            </div>
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-2.5 text-xs space-y-1">
              <div className="font-bold text-emerald-800 flex items-center gap-1">
                <Zap className="w-3.5 h-3.5" /> Pickup: {store.pickupTime}
              </div>
              <div className="text-emerald-700 flex items-center gap-1">
                <Truck className="w-3.5 h-3.5" /> Free delivery ₹{store.freeDeliveryAbove}+
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Store Products */}
      <section className="space-y-4">
        <h2 className="text-xl font-display font-bold text-[#172B4D]">
          Products from {store.name} ({storeProducts.length})
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {storeProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Store Reviews */}
      {storeReviews.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-display font-bold text-[#172B4D]">
            Recent Shop Reviews
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            {storeReviews.map((rev) => (
              <div key={rev.id} className="bg-white rounded-2xl border border-[#E4EBE6] p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-[#172B4D]">{rev.title}</span>
                  <span className="inline-flex items-center gap-1 bg-emerald-600 text-white text-xs font-bold px-2 py-0.5 rounded-md">
                    {rev.rating} <Star className="w-3 h-3 fill-current" />
                  </span>
                </div>
                <p className="text-sm text-slate-600">{rev.comment}</p>
                <div className="text-xs text-slate-400">
                  {rev.customerName} • {rev.productName}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

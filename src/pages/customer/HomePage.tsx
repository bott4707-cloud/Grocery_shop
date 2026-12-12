import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Clock,
  MapPin,
  Sparkles,
  Star,
  Store,
  Tag,
  Truck,
  UtensilsCrossed,
  Zap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ProductCard } from '../../components/products/ProductCard';
import { makeSvgFallback } from '../../utils/format';

export const HomePage: React.FC = () => {
  const { products, stores, categories, restaurants, recentlyViewed, selectedCity } = useApp();

  const activeProducts = products.filter((p) => p.status !== 'Suspended');
  const cityFilteredStores =
    selectedCity === 'All Cities'
      ? stores.filter((s) => s.status === 'Active')
      : stores.filter((s) => s.status === 'Active' && s.city === selectedCity);

  const visibleStores =
    cityFilteredStores.length > 0
      ? cityFilteredStores
      : stores.filter((s) => s.status === 'Active');

  const featuredProducts = activeProducts.filter((p) => p.isFeatured).slice(0, 8);
  const topDeals = activeProducts.filter((p) => p.isTopDeal).slice(0, 5);
  const newArrivals = activeProducts.filter((p) => p.isNewArrival).slice(0, 5);
  const recentProducts = activeProducts.filter((p) => recentlyViewed.includes(p.id)).slice(0, 5);

  return (
    <div className="space-y-12 pb-8">
      {/* Hero Banner */}
      <section className="bg-gradient-to-br from-[#10264A] via-[#0E3572] to-[#0866E8] text-white">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-10 md:py-14 grid md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 px-3.5 py-1.5 rounded-full text-xs font-semibold text-sky-200">
              <Sparkles className="w-3.5 h-3.5 text-[#FF6B00]" />
              <span>Shop Local • Grow Local — {selectedCity}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-display font-extrabold tracking-tight leading-[1.12]">
              Trusted Neighborhood Shops,{' '}
              <span className="text-[#FF6B00]">Delivered Today</span> or Ready for Pickup.
            </h1>
            <p className="text-slate-200 text-sm sm:text-base max-w-xl leading-relaxed">
              Discover fresh groceries, electronics, handloom fashion, and artisan goods from verified local businesses near you. Mix delivery and instant store pickup in one cart.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#FF6B00] hover:bg-[#E85F00] text-white font-semibold text-sm shadow-lg transition-all"
              >
                Explore Marketplace <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/seller/register"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-semibold text-sm transition-all"
              >
                <Store className="w-4 h-4" /> Open Your Local Shop
              </Link>
            </div>
          </div>

          {/* Promotional Highlight Cards */}
          <div className="md:col-span-5 grid grid-cols-2 gap-3.5">
            <div className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-2xl p-4 space-y-2">
              <div className="w-9 h-9 rounded-xl bg-[#FF6B00] flex items-center justify-center">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <div className="font-display font-bold text-lg">20-Min Pickup</div>
              <p className="text-xs text-slate-200">
                Reserve online & collect with your instant verification code.
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-2xl p-4 space-y-2">
              <div className="w-9 h-9 rounded-xl bg-emerald-500 flex items-center justify-center">
                <Truck className="w-5 h-5 text-white" />
              </div>
              <div className="font-display font-bold text-lg">Local Delivery</div>
              <p className="text-xs text-slate-200">
                Same-day doorstep delivery from neighborhood sellers.
              </p>
            </div>
            <div className="col-span-2 bg-white text-slate-900 rounded-2xl p-4 flex items-center justify-between shadow-lg">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#FF6B00]">
                  Weekend Local Fest
                </div>
                <div className="font-display font-bold text-base text-[#10264A]">
                  Up to 40% Off on Top Neighborhood Deals
                </div>
              </div>
              <Link
                to="/products?deal=true"
                className="shrink-0 px-3.5 py-2 rounded-xl bg-[#0866E8] text-white text-xs font-semibold hover:bg-[#0652BC]"
              >
                Shop Deals
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Product Categories */}
      <section className="w-full px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl sm:text-2xl font-display font-bold text-[#10264A]">
              Shop by Category
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Browse local essentials across {categories.filter((c) => c.isActive).length} curated categories
            </p>
          </div>
          <Link
            to="/categories"
            className="text-sm font-semibold text-[#0866E8] hover:underline flex items-center gap-1"
          >
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {categories
            .filter((c) => c.isActive)
            .map((cat) => (
              <Link
                key={cat.id}
                to={`/category/${cat.slug}`}
                className="group bg-white rounded-2xl border border-slate-200/80 p-3 text-center hover:border-[#0866E8] hover:shadow-md transition-all flex flex-col items-center"
              >
                <div className="w-16 h-16 rounded-2xl overflow-hidden bg-slate-100 mb-2.5">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = makeSvgFallback(cat.name);
                    }}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                </div>
                <span className="text-xs font-semibold text-[#10264A] group-hover:text-[#0866E8] line-clamp-2 leading-tight">
                  {cat.name}
                </span>
              </Link>
            ))}
        </div>
      </section>

      {/* Top Deals */}
      <section className="w-full px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200/70 rounded-3xl p-5 sm:p-6">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#FF6B00] text-white flex items-center justify-center">
                <Tag className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-display font-bold text-[#10264A]">
                  Top Local Deals
                </h2>
                <p className="text-xs text-slate-600">
                  Limited-time neighborhood savings from verified sellers
                </p>
              </div>
            </div>
            <Link
              to="/products?deal=true"
              className="text-sm font-semibold text-[#FF6B00] hover:underline flex items-center gap-1"
            >
              See all deals <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {topDeals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="w-full px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl sm:text-2xl font-display font-bold text-[#10264A]">
              Featured Products
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Handpicked bestsellers from local stores
            </p>
          </div>
          <Link
            to="/products"
            className="text-sm font-semibold text-[#0866E8] hover:underline flex items-center gap-1"
          >
            Browse Catalog <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Popular Local Shops */}
      <section className="w-full px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl sm:text-2xl font-display font-bold text-[#10264A]">
              Popular Local Shops
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              {selectedCity === 'All Cities'
                ? 'Trusted neighborhood businesses across India'
                : `Verified shops in ${selectedCity}`}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {visibleStores.slice(0, 5).map((store) => (
            <Link
              key={store.id}
              to={`/store/${store.id}`}
              className="group bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col"
            >
              <div className="h-24 bg-slate-100 relative overflow-hidden">
                <img
                  src={store.banner}
                  alt={store.name}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = makeSvgFallback(store.name);
                  }}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                {store.isVerified && (
                  <span className="absolute top-2 right-2 inline-flex items-center gap-1 bg-white/95 text-[#0866E8] text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs">
                    <BadgeCheck className="w-3 h-3" /> Verified
                  </span>
                )}
              </div>
              <div className="p-4 pt-0 relative flex-1 flex flex-col">
                <img
                  src={store.logo}
                  alt={store.name}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = makeSvgFallback(store.name);
                  }}
                  className="w-12 h-12 rounded-xl object-cover border-2 border-white shadow-md -mt-6 bg-white mb-2"
                />
                <h3 className="font-bold text-sm text-[#10264A] group-hover:text-[#0866E8] line-clamp-1">
                  {store.name}
                </h3>
                <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3 h-3 text-[#FF6B00]" /> {store.city}
                </div>
                <div className="mt-auto pt-3 flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
                    <Star className="w-3.5 h-3.5 fill-current" /> {store.rating} ({store.reviewCount})
                  </span>
                  <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                    Pickup {store.pickupTime}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* New Arrivals */}
      <section className="w-full px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl sm:text-2xl font-display font-bold text-[#10264A]">
              New Arrivals
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Freshly added products from local sellers
            </p>
          </div>
          <Link
            to="/products?sort=newest"
            className="text-sm font-semibold text-[#0866E8] hover:underline flex items-center gap-1"
          >
            View Newest <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Zomato-Style Food & Restaurant Recommendations */}
      <section className="w-full px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#FF6B00] text-white flex items-center justify-center">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-display font-bold text-[#10264A]">
                Food & Restaurant Recommendations
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Hot meals from popular neighborhood kitchens
              </p>
            </div>
          </div>
          <Link
            to="/food"
            className="text-sm font-semibold text-[#FF6B00] hover:underline flex items-center gap-1"
          >
            Explore Food <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {restaurants.slice(0, 4).map((r) => (
            <Link
              key={r.id}
              to={`/restaurant/${r.id}`}
              className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col"
            >
              <div className="h-36 bg-slate-100 relative overflow-hidden">
                <img
                  src={r.image}
                  alt={r.name}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = makeSvgFallback(r.name);
                  }}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                {r.offerText && (
                  <span className="absolute bottom-2 left-2 bg-[#0866E8] text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                    {r.offerText}
                  </span>
                )}
              </div>
              <div className="p-4 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-sm text-[#10264A] truncate">{r.name}</h3>
                  <span className="text-xs font-bold text-emerald-700">★ {r.rating}</span>
                </div>
                <div className="text-xs text-slate-500 truncate">{r.cuisines.join(' • ')}</div>
                <div className="text-[11px] text-slate-500 flex items-center gap-1 pt-1">
                  <Clock className="w-3 h-3 text-[#FF6B00]" /> {r.deliveryTime} • {r.area}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Recently Viewed */}
      {recentProducts.length > 0 && (
        <section className="w-full px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-display font-bold text-[#10264A]">Recently Viewed</h2>
            <Link to="/products" className="text-sm font-semibold text-[#0866E8] hover:underline">
              See All →
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {recentProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

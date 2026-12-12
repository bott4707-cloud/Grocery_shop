import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Clock, MapPin, Search, SlidersHorizontal, Utensils, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ProductCard } from '../../components/products/ProductCard';
import { formatINR, getDiscountPercent, makeSvgFallback } from '../../utils/format';

const POPULAR_SEARCHES = ['Organic Oil', 'Headphones', 'Basmati Rice', 'Kurta', 'Biryani', 'Yoga Mat'];

export const SearchResultsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = (searchParams.get('q') || '').trim();
  const { products, stores, restaurants, menuItems, recentSearches, addRecentSearch } = useApp();

  const [localInput, setLocalInput] = useState(query);
  const [catFilter, setCatFilter] = useState('All');
  const [brandFilter, setBrandFilter] = useState('All');
  const [sellerFilter, setSellerFilter] = useState('All');
  const [maxPrice, setMaxPrice] = useState(6000);
  const [minRating, setMinRating] = useState(0);
  const [minDiscount, setMinDiscount] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [deliveryType, setDeliveryType] = useState<'all' | 'delivery' | 'pickup'>('all');
  const [sortBy, setSortBy] = useState('relevance');
  const [showFilters, setShowFilters] = useState(false);

  const lower = query.toLowerCase();

  const uniqueBrands = useMemo(
    () => Array.from(new Set(products.map((p) => p.brand))).sort(),
    [products]
  );
  const uniqueCategories = useMemo(
    () => Array.from(new Set(products.map((p) => p.category))).sort(),
    [products]
  );

  const matchingProducts = useMemo(() => {
    let list = products.filter((p) => p.status !== 'Suspended');

    if (lower) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(lower) ||
          p.description.toLowerCase().includes(lower) ||
          p.category.toLowerCase().includes(lower) ||
          p.subcategory.toLowerCase().includes(lower) ||
          p.brand.toLowerCase().includes(lower) ||
          p.storeName.toLowerCase().includes(lower)
      );
    }

    if (catFilter !== 'All') list = list.filter((p) => p.category === catFilter);
    if (brandFilter !== 'All') list = list.filter((p) => p.brand === brandFilter);
    if (sellerFilter !== 'All') list = list.filter((p) => p.storeId === sellerFilter);
    if (inStockOnly) list = list.filter((p) => p.stock > 0 && p.status === 'Active');
    if (minRating > 0) list = list.filter((p) => p.rating >= minRating);
    if (minDiscount > 0) {
      list = list.filter((p) => getDiscountPercent(p.originalPrice, p.sellingPrice) >= minDiscount);
    }
    if (deliveryType !== 'all') {
      const eligibleIds = new Set(
        stores
          .filter((s) => (deliveryType === 'pickup' ? s.pickupAvailable : s.deliveryAvailable))
          .map((s) => s.id)
      );
      list = list.filter((p) => eligibleIds.has(p.storeId));
    }
    list = list.filter((p) => p.sellingPrice <= maxPrice);

    if (sortBy === 'price-asc') list = [...list].sort((a, b) => a.sellingPrice - b.sellingPrice);
    else if (sortBy === 'price-desc') list = [...list].sort((a, b) => b.sellingPrice - a.sellingPrice);
    else if (sortBy === 'rating') list = [...list].sort((a, b) => b.rating - a.rating);
    else if (sortBy === 'newest') list = [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    else if (sortBy === 'bestselling') list = [...list].sort((a, b) => b.reviewCount - a.reviewCount);

    return list;
  }, [
    products,
    stores,
    lower,
    catFilter,
    brandFilter,
    sellerFilter,
    inStockOnly,
    minRating,
    minDiscount,
    deliveryType,
    maxPrice,
    sortBy,
  ]);

  const matchingFood = useMemo(() => {
    if (!lower) return [];
    return menuItems.filter(
      (m) =>
        m.name.toLowerCase().includes(lower) ||
        m.category.toLowerCase().includes(lower) ||
        m.description.toLowerCase().includes(lower)
    );
  }, [menuItems, lower]);

  const matchingRestaurants = useMemo(() => {
    if (!lower) return [];
    return restaurants.filter(
      (r) =>
        r.name.toLowerCase().includes(lower) ||
        r.cuisines.some((c) => c.toLowerCase().includes(lower)) ||
        r.area.toLowerCase().includes(lower)
    );
  }, [restaurants, lower]);

  const applyQuery = (q: string) => {
    setLocalInput(q);
    if (q.trim()) addRecentSearch(q.trim());
    const next = new URLSearchParams(searchParams);
    if (q.trim()) next.set('q', q.trim());
    else next.delete('q');
    setSearchParams(next);
  };

  const resetAllFilters = () => {
    setCatFilter('All');
    setBrandFilter('All');
    setSellerFilter('All');
    setMaxPrice(6000);
    setMinRating(0);
    setMinDiscount(0);
    setInStockOnly(false);
    setDeliveryType('all');
    setSortBy('relevance');
  };

  const totalResults = matchingProducts.length + matchingFood.length + matchingRestaurants.length;

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Search Bar & Quick Chips */}
      <div className="bg-white rounded-2xl border border-[#E4EBE6] p-5 space-y-4 shadow-xs">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            applyQuery(localInput);
          }}
          className="flex flex-wrap gap-3 items-center"
        >
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={localInput}
              onChange={(e) => setLocalInput(e.target.value)}
              placeholder="Search products, groceries, restaurants, dishes, or brands..."
              className="w-full border border-[#E4EBE6] rounded-xl pl-10 pr-10 py-2.5 text-sm focus:outline-none focus:border-[#168A55]"
            />
            {localInput && (
              <button
                type="button"
                onClick={() => applyQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#168A55] hover:bg-[#116B45] text-white text-sm font-semibold cursor-pointer"
          >
            Search
          </button>
          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            className="lg:hidden px-4 py-2.5 rounded-xl border border-[#E4EBE6] text-xs font-semibold flex items-center gap-1.5"
          >
            <SlidersHorizontal className="w-4 h-4" /> Filters
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {recentSearches.length > 0 && (
            <>
              <span className="text-slate-400 font-semibold">Recent:</span>
              {recentSearches.map((rs) => (
                <button
                  key={rs}
                  onClick={() => applyQuery(rs)}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-emerald-50 hover:text-[#168A55] text-slate-700 cursor-pointer"
                >
                  {rs}
                </button>
              ))}
            </>
          )}
          <span className="text-slate-400 font-semibold ml-2">Popular:</span>
          {POPULAR_SEARCHES.map((ps) => (
            <button
              key={ps}
              onClick={() => applyQuery(ps)}
              className="px-2.5 py-1 rounded-lg bg-emerald-50 text-[#168A55] hover:bg-blue-100 cursor-pointer"
            >
              {ps}
            </button>
          ))}
        </div>
      </div>

      {/* Header & Sort */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-display font-bold text-[#172B4D]">
            {query ? `Results for "${query}"` : 'Universal Marketplace Search'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Found {totalResults} matching item(s) across products, groceries, restaurants & dishes
          </p>
        </div>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="bg-white border border-[#E4EBE6] rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium"
        >
          <option value="relevance">Sort: Relevance</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="rating">Highest Rated</option>
          <option value="newest">Newest</option>
          <option value="bestselling">Best-Selling</option>
        </select>
      </div>

      {/* Main Grid: Filters + Results */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <aside
          className={`lg:col-span-3 bg-white rounded-2xl border border-[#E4EBE6] p-5 space-y-4 ${
            showFilters ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-sm text-[#172B4D]">Advanced Filters</h2>
            <button
              onClick={resetAllFilters}
              className="text-xs font-semibold text-[#168A55] hover:underline cursor-pointer"
            >
              Reset All
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Category</label>
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="w-full border border-[#E4EBE6] rounded-xl px-3 py-2 text-xs"
            >
              <option value="All">All Categories</option>
              {uniqueCategories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Brand</label>
            <select
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
              className="w-full border border-[#E4EBE6] rounded-xl px-3 py-2 text-xs"
            >
              <option value="All">All Brands</option>
              {uniqueBrands.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Seller</label>
            <select
              value={sellerFilter}
              onChange={(e) => setSellerFilter(e.target.value)}
              className="w-full border border-[#E4EBE6] rounded-xl px-3 py-2 text-xs"
            >
              <option value="All">All Local Shops</option>
              {stores.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1">
              <span>Max Price</span>
              <span className="text-[#168A55]">₹{maxPrice}</span>
            </div>
            <input
              type="range"
              min={200}
              max={6000}
              step={100}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-[#168A55]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Min Rating</label>
              <select
                value={minRating}
                onChange={(e) => setMinRating(Number(e.target.value))}
                className="w-full border border-[#E4EBE6] rounded-xl px-2 py-1.5 text-xs"
              >
                <option value={0}>Any</option>
                <option value={4}>4★ & up</option>
                <option value={4.5}>4.5★ & up</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Min Discount</label>
              <select
                value={minDiscount}
                onChange={(e) => setMinDiscount(Number(e.target.value))}
                className="w-full border border-[#E4EBE6] rounded-xl px-2 py-1.5 text-xs"
              >
                <option value={0}>Any</option>
                <option value={15}>15%+ Off</option>
                <option value={25}>25%+ Off</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Delivery Type</label>
            <select
              value={deliveryType}
              onChange={(e) => setDeliveryType(e.target.value as 'all' | 'delivery' | 'pickup')}
              className="w-full border border-[#E4EBE6] rounded-xl px-3 py-2 text-xs"
            >
              <option value="all">Delivery & Store Pickup</option>
              <option value="delivery">Home Delivery Available</option>
              <option value="pickup">Store Pickup Available</option>
            </select>
          </div>

          <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="accent-[#168A55]"
            />
            In-Stock Availability Only
          </label>
        </aside>

        <div className="lg:col-span-9 space-y-6">
          {/* Matching Restaurants / Food */}
          {(matchingRestaurants.length > 0 || matchingFood.length > 0) && (
            <section className="space-y-3">
              <h2 className="text-base font-display font-bold text-[#172B4D] flex items-center gap-2">
                <Utensils className="w-4 h-4 text-[#FF9F1C]" /> Restaurants & Food Matches
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {matchingRestaurants.map((r) => (
                  <Link
                    key={r.id}
                    to={`/restaurant/${r.id}`}
                    className="bg-white rounded-2xl border border-[#E4EBE6] p-4 flex items-center gap-3 hover:border-[#FF9F1C]"
                  >
                    <img
                      src={r.image}
                      alt={r.name}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = makeSvgFallback(r.name);
                      }}
                      className="w-14 h-14 rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-[#172B4D] truncate">{r.name}</div>
                      <div className="text-xs text-slate-500 flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {r.area}
                      </div>
                      <div className="text-xs font-semibold text-emerald-700 flex items-center gap-2 mt-0.5">
                        <span>★ {r.rating}</span>
                        <span className="flex items-center gap-0.5 text-slate-500">
                          <Clock className="w-3 h-3" /> {r.deliveryTime}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
                {matchingFood.map((f) => (
                  <Link
                    key={f.id}
                    to={`/restaurant/${f.restaurantId}`}
                    className="bg-white rounded-2xl border border-[#E4EBE6] p-4 flex items-center gap-3 hover:border-[#FF9F1C]"
                  >
                    <img
                      src={f.image}
                      alt={f.name}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = makeSvgFallback(f.name);
                      }}
                      className="w-14 h-14 rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-[#172B4D] truncate">{f.name}</div>
                      <div className="text-xs text-slate-500">{f.category}</div>
                      <div className="text-xs font-bold text-[#168A55] mt-0.5">
                        {formatINR(f.price)}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Product Matches or Recommended Alternatives */}
          {matchingProducts.length === 0 && matchingFood.length === 0 && matchingRestaurants.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E4EBE6] p-8 space-y-5">
              <div className="text-center space-y-2">
                <div className="font-bold text-lg text-[#172B4D]">
                  No results found for "{query}"
                </div>
                <p className="text-sm text-slate-500">
                  Try clearing your filters or explore these recommended local alternatives below.
                </p>
                <button
                  onClick={() => {
                    applyQuery('');
                    resetAllFilters();
                  }}
                  className="px-4 py-2 rounded-xl bg-[#168A55] text-white text-xs font-semibold cursor-pointer"
                >
                  Clear Search & Filters
                </button>
              </div>
              <div>
                <h3 className="font-display font-bold text-sm text-[#172B4D] mb-3">
                  Recommended Alternatives
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {products.slice(0, 4).map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
              {matchingProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

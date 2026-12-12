import React, { useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ProductCard } from '../../components/products/ProductCard';

export const ProductListingPage: React.FC = () => {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const { products, categories, stores, selectedCity } = useApp();

  const activeCategoryObj = slug
    ? categories.find((c) => c.slug === slug)
    : undefined;

  const [selectedCategory, setSelectedCategory] = useState<string>(
    activeCategoryObj?.name || searchParams.get('cat') || 'All'
  );
  const [selectedSub, setSelectedSub] = useState<string>(
    searchParams.get('sub') || 'All'
  );
  const [maxPrice, setMaxPrice] = useState<number>(6000);
  const [selectedBrand, setSelectedBrand] = useState<string>('All');
  const [minRating, setMinRating] = useState<number>(0);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [visibleCount, setVisibleCount] = useState<number>(15);
  const [sortBy, setSortBy] = useState<string>(
    searchParams.get('sort') || 'featured'
  );
  const [onlyDeals, setOnlyDeals] = useState<boolean>(
    searchParams.get('deal') === 'true'
  );
  const [showFilters, setShowFilters] = useState(false);

  const routeKey = `${slug || ''}|${searchParams.get('cat') || ''}|${searchParams.get('sub') || ''}`;
  const [prevRouteKey, setPrevRouteKey] = useState(routeKey);
  if (routeKey !== prevRouteKey) {
    setPrevRouteKey(routeKey);
    setSelectedCategory(activeCategoryObj?.name || searchParams.get('cat') || 'All');
    setSelectedSub(searchParams.get('sub') || 'All');
    setVisibleCount(15);
  }

  const availableBrands = useMemo(
    () => Array.from(new Set(products.filter((p) => p.status !== 'Suspended').map((p) => p.brand))).sort(),
    [products]
  );

  const filtered = useMemo(() => {
    let list = products.filter((p) => p.status !== 'Suspended');

    if (selectedCity !== 'All Cities') {
      const cityStoreIds = new Set(
        stores.filter((s) => s.city === selectedCity).map((s) => s.id)
      );
      const cityMatches = list.filter((p) => cityStoreIds.has(p.storeId));
      if (cityMatches.length > 0) list = cityMatches;
    }

    if (selectedCategory !== 'All') {
      list = list.filter((p) => p.category === selectedCategory);
    }
    if (selectedSub !== 'All') {
      list = list.filter((p) => p.subcategory === selectedSub);
    }
    if (selectedBrand !== 'All') {
      list = list.filter((p) => p.brand === selectedBrand);
    }
    if (minRating > 0) {
      list = list.filter((p) => p.rating >= minRating);
    }
    if (inStockOnly) {
      list = list.filter((p) => p.stock > 0);
    }
    if (onlyDeals) {
      list = list.filter((p) => p.isTopDeal || p.originalPrice > p.sellingPrice);
    }
    list = list.filter((p) => p.sellingPrice <= maxPrice);

    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => a.sellingPrice - b.sellingPrice);
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => b.sellingPrice - a.sellingPrice);
    } else if (sortBy === 'rating') {
      list = [...list].sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'newest') {
      list = [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
    return list;
  }, [products, stores, selectedCity, selectedCategory, selectedSub, selectedBrand, minRating, inStockOnly, onlyDeals, maxPrice, sortBy]);

  const availableSubs = useMemo(() => {
    const cat = categories.find((c) => c.name === selectedCategory);
    return cat ? cat.subcategories : [];
  }, [categories, selectedCategory]);

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-[#172B4D]">
            {selectedCategory === 'All' ? 'All Local Products' : selectedCategory}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Showing {filtered.length} products {selectedCity !== 'All Cities' ? `in ${selectedCity}` : ''}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-[#E4EBE6] text-xs font-semibold text-slate-700"
          >
            <SlidersHorizontal className="w-4 h-4" /> Filters
          </button>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-white border border-[#E4EBE6] rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 focus:outline-none focus:border-[#168A55]"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Customer Rating</option>
            <option value="newest">Newest Arrivals</option>
          </select>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Sidebar Filters */}
        <aside
          className={`lg:col-span-3 space-y-5 bg-white rounded-2xl border border-[#E4EBE6] p-5 h-fit ${
            showFilters ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-sm text-[#172B4D]">Filters</h2>
            <button
              onClick={() => {
                setSelectedCategory('All');
                setSelectedSub('All');
                setSelectedBrand('All');
                setMinRating(0);
                setInStockOnly(false);
                setMaxPrice(6000);
                setOnlyDeals(false);
              }}
              className="text-xs text-[#168A55] font-semibold hover:underline cursor-pointer"
            >
              Reset
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-2">
              Category
            </label>
            <div className="space-y-1.5">
              <button
                onClick={() => {
                  setSelectedCategory('All');
                  setSelectedSub('All');
                }}
                className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                  selectedCategory === 'All'
                    ? 'bg-emerald-50 text-[#168A55] font-semibold'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                All Categories
              </button>
              {categories
                .filter((c) => c.isActive)
                .map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => {
                      setSelectedCategory(cat.name);
                      setSelectedSub('All');
                    }}
                    className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                      selectedCategory === cat.name
                        ? 'bg-emerald-50 text-[#168A55] font-semibold'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
            </div>
          </div>

          {availableSubs.length > 0 && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-2">
                Subcategory
              </label>
              <select
                value={selectedSub}
                onChange={(e) => setSelectedSub(e.target.value)}
                className="w-full border border-[#E4EBE6] rounded-xl px-3 py-2 text-xs"
              >
                <option value="All">All Subcategories</option>
                {availableSubs.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-2">
              <span>Max Price</span>
              <span className="text-[#168A55]">₹{maxPrice.toLocaleString('en-IN')}</span>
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

          <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={onlyDeals}
              onChange={(e) => setOnlyDeals(e.target.checked)}
              className="rounded accent-[#FF9F1C]"
            />
            Top Deals & Discounts Only
          </label>

          <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="rounded accent-[#168A55]"
            />
            In-Stock Items Only
          </label>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-2">Brand</label>
            <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              className="w-full border border-[#E4EBE6] rounded-xl px-3 py-2 text-xs"
            >
              <option value="All">All Brands</option>
              {availableBrands.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-2">Minimum Rating</label>
            <select
              value={minRating}
              onChange={(e) => setMinRating(Number(e.target.value))}
              className="w-full border border-[#E4EBE6] rounded-xl px-3 py-2 text-xs"
            >
              <option value={0}>Any Rating</option>
              <option value={4}>4.0★ & above</option>
              <option value={4.5}>4.5★ & above</option>
            </select>
          </div>

          {showFilters && (
            <button
              onClick={() => setShowFilters(false)}
              className="lg:hidden w-full py-2 rounded-xl bg-[#172B4D] text-white text-xs font-semibold flex items-center justify-center gap-1"
            >
              <X className="w-4 h-4" /> Apply Filters
            </button>
          )}
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {filtered.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E4EBE6] p-12 text-center space-y-3">
              <div className="text-lg font-bold text-[#172B4D]">No products match your filters</div>
              <p className="text-sm text-slate-500">
                Try clearing your category or price filters to view more local items.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {filtered.slice(0, visibleCount).map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              {visibleCount < filtered.length && (
                <div className="flex justify-center">
                  <button
                    onClick={() => setVisibleCount((c) => c + 15)}
                    className="px-6 py-2.5 rounded-xl bg-white border border-[#E4EBE6] hover:border-[#168A55] text-sm font-semibold text-[#172B4D] hover:text-[#168A55] shadow-xs cursor-pointer"
                  >
                    Load More ({filtered.length - visibleCount} remaining)
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

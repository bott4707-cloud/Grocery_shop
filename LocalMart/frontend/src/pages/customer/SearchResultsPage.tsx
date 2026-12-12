import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MapPin, Search, Star } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ProductCard } from '../../components/products/ProductCard';
import { makeSvgFallback } from '../../utils/format';

export const SearchResultsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const query = (searchParams.get('q') || '').trim();
  const { products, stores } = useApp();

  const lower = query.toLowerCase();

  const matchingProducts = products.filter(
    (p) =>
      p.status !== 'Suspended' &&
      (!lower ||
        p.name.toLowerCase().includes(lower) ||
        p.description.toLowerCase().includes(lower) ||
        p.category.toLowerCase().includes(lower) ||
        p.brand.toLowerCase().includes(lower) ||
        p.storeName.toLowerCase().includes(lower))
  );

  const matchingStores = stores.filter(
    (s) =>
      s.status === 'Active' &&
      (!lower ||
        s.name.toLowerCase().includes(lower) ||
        s.city.toLowerCase().includes(lower) ||
        s.category.toLowerCase().includes(lower))
  );

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0866E8] flex items-center justify-center">
          <Search className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-2xl font-display font-bold text-[#10264A]">
            {query ? `Search results for "${query}"` : 'Search LocalMart'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Found {matchingProducts.length} products and {matchingStores.length} local shops
          </p>
        </div>
      </div>

      {matchingStores.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-display font-bold text-[#10264A]">Matching Local Shops</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {matchingStores.map((store) => (
              <Link
                key={store.id}
                to={`/store/${store.id}`}
                className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-3 hover:border-[#0866E8] transition-all"
              >
                <img
                  src={store.logo}
                  alt={store.name}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = makeSvgFallback(store.name);
                  }}
                  className="w-12 h-12 rounded-xl object-cover"
                />
                <div className="min-w-0">
                  <div className="font-bold text-sm text-[#10264A] truncate">{store.name}</div>
                  <div className="text-xs text-slate-500 flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> {store.city}
                  </div>
                  <div className="text-xs font-semibold text-amber-600 flex items-center gap-1 mt-0.5">
                    <Star className="w-3 h-3 fill-current" /> {store.rating}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="space-y-4">
        <h2 className="text-lg font-display font-bold text-[#10264A]">Products</h2>
        {matchingProducts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
            <div className="font-bold text-[#10264A]">No products found</div>
            <p className="text-sm text-slate-500">
              Try searching for groceries, headphones, kurta, ghee, or browse all categories.
            </p>
            <Link
              to="/products"
              className="inline-block mt-2 px-5 py-2 rounded-xl bg-[#0866E8] text-white text-sm font-semibold"
            >
              Browse All Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {matchingProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

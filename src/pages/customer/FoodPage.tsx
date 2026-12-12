import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, MapPin, Search, Star, Tag, UtensilsCrossed } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { makeSvgFallback } from '../../utils/format';

const CUISINES = ['All', 'North Indian', 'South Indian', 'Biryani', 'Street Food', 'Pizza', 'Healthy', 'Chinese'];

export const FoodPage: React.FC = () => {
  const { restaurants, selectedCity, foodCart } = useApp();
  const [query, setQuery] = useState('');
  const [cuisine, setCuisine] = useState('All');
  const [pureVegOnly, setPureVegOnly] = useState(false);

  const filtered = useMemo(() => {
    return restaurants.filter((r) => {
      if (selectedCity !== 'All Cities' && r.city !== selectedCity) return false;
      if (pureVegOnly && !r.isPureVeg) return false;
      if (cuisine !== 'All' && !r.cuisines.some((c) => c.toLowerCase().includes(cuisine.toLowerCase()))) {
        return false;
      }
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          r.name.toLowerCase().includes(q) ||
          r.area.toLowerCase().includes(q) ||
          r.cuisines.some((c) => c.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [restaurants, selectedCity, pureVegOnly, cuisine, query]);

  const foodCount = foodCart.reduce((s, f) => s + f.quantity, 0);

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Zomato-Inspired Food Banner */}
      <div className="bg-gradient-to-r from-[#172B4D] via-[#1A3A6E] to-[#FF9F1C] rounded-3xl p-6 sm:p-8 text-white flex flex-wrap items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-bold">
            <UtensilsCrossed className="w-3.5 h-3.5" /> Local Restaurants & Hot Meals
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-extrabold">
            Order Food from Neighborhood Kitchens
          </h1>
          <p className="text-xs sm:text-sm text-slate-100">
            Discover top-rated local restaurants, filter by cuisine or pure-veg, customize dishes, and track food delivery live.
          </p>
        </div>

        <div className="w-full sm:w-80 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search restaurants or cuisines..."
            className="w-full bg-white text-slate-900 rounded-xl pl-10 pr-3.5 py-2.5 text-sm focus:outline-none"
          />
        </div>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {CUISINES.map((c) => (
            <button
              key={c}
              onClick={() => setCuisine(c)}
              className={`shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                cuisine === c
                  ? 'bg-[#168A55] text-white border-[#168A55]'
                  : 'bg-white text-slate-700 border-[#E4EBE6] hover:border-[#168A55]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <label className="inline-flex items-center gap-2 bg-white border border-[#E4EBE6] px-3.5 py-1.5 rounded-xl text-xs font-semibold text-emerald-700 cursor-pointer">
            <input
              type="checkbox"
              checked={pureVegOnly}
              onChange={(e) => setPureVegOnly(e.target.checked)}
              className="accent-emerald-600"
            />
            Pure Veg Only
          </label>
          {foodCount > 0 && (
            <Link
              to={`/restaurant/${foodCart[0].item.restaurantId}`}
              className="px-3.5 py-1.5 rounded-xl bg-[#FF9F1C] text-white text-xs font-bold"
            >
              Food Cart ({foodCount})
            </Link>
          )}
        </div>
      </div>

      {/* Restaurant Cards */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E4EBE6] p-10 text-center space-y-2">
          <div className="font-bold text-[#172B4D]">No matching restaurants found</div>
          <p className="text-xs text-slate-500">
            Try switching city to "All Cities" or clearing your cuisine filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map((rest) => (
            <Link
              key={rest.id}
              to={`/restaurant/${rest.id}`}
              className="group bg-white rounded-2xl border border-[#E4EBE6] overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col"
            >
              <div className="relative h-44 bg-slate-100 overflow-hidden">
                <img
                  src={rest.image}
                  alt={rest.name}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = makeSvgFallback(rest.name);
                  }}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                {rest.offerText && (
                  <span className="absolute bottom-2.5 left-2.5 bg-[#168A55] text-white text-[11px] font-bold px-2.5 py-1 rounded-lg flex items-center gap-1 shadow-sm">
                    <Tag className="w-3 h-3" /> {rest.offerText}
                  </span>
                )}
                {rest.isPureVeg && (
                  <span className="absolute top-2.5 right-2.5 bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                    PURE VEG
                  </span>
                )}
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display font-bold text-base text-[#172B4D] group-hover:text-[#168A55] truncate">
                      {rest.name}
                    </h3>
                    <span className="inline-flex items-center gap-0.5 bg-emerald-600 text-white text-xs font-bold px-1.5 py-0.5 rounded-md shrink-0">
                      {rest.rating} <Star className="w-3 h-3 fill-current" />
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 truncate mt-0.5">
                    {rest.cuisines.join(' • ')}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                  <span className="flex items-center gap-1 truncate">
                    <MapPin className="w-3.5 h-3.5 text-[#FF9F1C] shrink-0" />
                    <span className="truncate">{rest.area}</span>
                  </span>
                  <span className="flex items-center gap-1 font-semibold text-[#172B4D] shrink-0">
                    <Clock className="w-3.5 h-3.5 text-[#168A55]" /> {rest.deliveryTime}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

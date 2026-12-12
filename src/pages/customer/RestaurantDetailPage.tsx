import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, MapPin, Minus, Plus, Star, Tag, Trash2, Utensils } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Modal } from '../../components/common/Modal';
import type { FoodMenuItem } from '../../types';
import { formatINR, makeSvgFallback } from '../../utils/format';

export const RestaurantDetailPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    restaurants,
    menuItems,
    foodCart,
    currentUser,
    addToFoodCart,
    updateFoodCartQty,
    removeFromFoodCart,
    placeFoodOrder,
  } = useApp();

  const restaurant = restaurants.find((r) => r.id === id);
  const [vegFilter, setVegFilter] = useState<'all' | 'veg'>('all');
  const [customItem, setCustomItem] = useState<FoodMenuItem | null>(null);
  const [selectedCustom, setSelectedCustom] = useState('');
  const [instructions, setInstructions] = useState('');
  const [address, setAddress] = useState(
    currentUser?.address || 'Flat 402, Palm Grove Apartments, Indiranagar, Bengaluru 560038'
  );
  const [paymentMethod, setPaymentMethod] = useState('UPI');

  const items = useMemo(
    () =>
      menuItems.filter(
        (m) =>
          m.restaurantId === id &&
          (vegFilter === 'all' || m.isVeg)
      ),
    [menuItems, id, vegFilter]
  );

  if (!restaurant) {
    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 py-16 text-center space-y-3">
        <h1 className="text-2xl font-display font-bold text-[#172B4D]">Restaurant not found</h1>
        <Link to="/food" className="text-sm font-semibold text-[#168A55] hover:underline">
          ← Back to Restaurants
        </Link>
      </div>
    );
  }

  const subtotal = foodCart.reduce((s, f) => s + f.item.price * f.quantity, 0);
  const deliveryFee = subtotal >= 299 || subtotal === 0 ? 0 : 29;
  const tax = Math.round(subtotal * 0.05);

  const handleConfirmAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customItem) return;
    addToFoodCart(customItem, restaurant.name, selectedCustom || undefined, instructions || undefined);
    setCustomItem(null);
    setInstructions('');
  };

  const handleCheckoutFood = (e: React.FormEvent) => {
    e.preventDefault();
    const created = placeFoodOrder({
      shippingAddress: address,
      paymentMethod,
      deliveryInstructions: instructions || 'Hand it to me',
    });
    if (created) {
      navigate(`/track/${created.id}`);
    }
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <Link
        to="/food"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#168A55] hover:underline"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Restaurants
      </Link>

      {/* Restaurant Header */}
      <div className="bg-white rounded-3xl border border-[#E4EBE6] overflow-hidden shadow-xs">
        <div className="h-44 sm:h-52 bg-slate-200 relative">
          <img
            src={restaurant.image}
            alt={restaurant.name}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = makeSvgFallback(restaurant.name);
            }}
            className="w-full h-full object-cover"
          />
          {restaurant.offerText && (
            <span className="absolute bottom-4 left-4 bg-[#FF9F1C] text-white text-xs font-bold px-3 py-1 rounded-xl flex items-center gap-1.5 shadow-md">
              <Tag className="w-3.5 h-3.5" /> {restaurant.offerText}
            </span>
          )}
        </div>
        <div className="p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-display font-extrabold text-[#172B4D]">
              {restaurant.name}
            </h1>
            <div className="text-xs sm:text-sm text-slate-500 mt-0.5">
              {restaurant.cuisines.join(' • ')} • ₹{restaurant.priceForTwo} for two
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 mt-2">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#FF9F1C]" /> {restaurant.address}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#168A55]" /> {restaurant.deliveryTime} (Illustrative)
              </span>
            </div>
          </div>

          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-2.5 text-center">
            <div className="text-lg font-extrabold text-emerald-700 flex items-center justify-center gap-1">
              {restaurant.rating} <Star className="w-4 h-4 fill-current" />
            </div>
            <div className="text-[11px] text-emerald-700">{restaurant.reviewCount} reviews</div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Menu List */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-display font-bold text-[#172B4D]">
              Menu ({items.length} dishes)
            </h2>
            <div className="flex gap-2">
              <button
                onClick={() => setVegFilter('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                  vegFilter === 'all' ? 'bg-[#172B4D] text-white' : 'bg-white text-slate-600'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setVegFilter('veg')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                  vegFilter === 'veg'
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white text-emerald-700 border-[#E4EBE6]'
                }`}
              >
                Pure Veg
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-[#E4EBE6] p-4 flex items-center justify-between gap-4 shadow-xs"
              >
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-3.5 h-3.5 rounded-xs border-2 flex items-center justify-center ${
                        item.isVeg ? 'border-emerald-600' : 'border-rose-600'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          item.isVeg ? 'bg-emerald-600' : 'bg-rose-600'
                        }`}
                      />
                    </span>
                    {item.isBestseller && (
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-50 text-[#FF9F1C]">
                        Bestseller
                      </span>
                    )}
                    <span className="text-[11px] text-slate-400">{item.category}</span>
                  </div>
                  <h3 className="font-bold text-sm sm:text-base text-[#172B4D]">{item.name}</h3>
                  <p className="text-xs text-slate-500 line-clamp-2">{item.description}</p>
                  <div className="flex items-baseline gap-2 pt-1">
                    <span className="font-bold text-sm text-[#172B4D]">{formatINR(item.price)}</span>
                    {item.originalPrice && (
                      <span className="text-xs text-slate-400 line-through">
                        {formatINR(item.originalPrice)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-center gap-2 shrink-0">
                  <img
                    src={item.image}
                    alt={item.name}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = makeSvgFallback(item.name);
                    }}
                    className="w-24 h-24 rounded-2xl object-cover bg-slate-100"
                  />
                  <button
                    disabled={!item.isAvailable}
                    onClick={() => {
                      if (item.customizations && item.customizations.length > 0) {
                        setCustomItem(item);
                        setSelectedCustom(item.customizations[0]);
                      } else {
                        addToFoodCart(item, restaurant.name);
                      }
                    }}
                    className="px-4 py-1.5 rounded-xl bg-[#168A55] hover:bg-[#116B45] disabled:bg-slate-200 text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    {item.isAvailable ? '+ Add' : 'Unavailable'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Food Cart & Quick Checkout */}
        <aside className="lg:col-span-4 bg-white rounded-2xl border border-[#E4EBE6] p-5 space-y-4 sticky top-24 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="font-display font-bold text-base text-[#172B4D] flex items-center gap-2">
              <Utensils className="w-4 h-4 text-[#FF9F1C]" /> Food Cart
            </h3>
            <span className="text-xs font-semibold text-slate-500">
              {foodCart.reduce((s, f) => s + f.quantity, 0)} items
            </span>
          </div>

          {foodCart.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">
              Add dishes from the menu to place a demo food order.
            </p>
          ) : (
            <form onSubmit={handleCheckoutFood} className="space-y-4">
              <div className="space-y-2.5 max-h-60 overflow-y-auto">
                {foodCart.map((entry) => (
                  <div
                    key={`${entry.item.id}-${entry.selectedCustomization || ''}`}
                    className="flex items-center justify-between gap-2 text-xs pb-2 border-b border-slate-100"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-[#172B4D] truncate">{entry.item.name}</div>
                      {entry.selectedCustomization && (
                        <div className="text-[11px] text-slate-400">{entry.selectedCustomization}</div>
                      )}
                      <div className="font-semibold text-slate-600 mt-0.5">
                        {formatINR(entry.item.price * entry.quantity)}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <div className="flex items-center border border-[#E4EBE6] rounded-lg">
                        <button
                          type="button"
                          onClick={() => updateFoodCartQty(entry.item.id, entry.quantity - 1)}
                          className="p-1 cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2 font-bold">{entry.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateFoodCartQty(entry.item.id, entry.quantity + 1)}
                          className="p-1 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromFoodCart(entry.item.id)}
                        className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Delivery Address
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full border border-[#E4EBE6] rounded-xl px-3 py-2 text-xs"
                />
              </div>

              <div className="flex gap-2">
                {['UPI', 'COD', 'Card'].map((pm) => (
                  <button
                    type="button"
                    key={pm}
                    onClick={() => setPaymentMethod(pm)}
                    className={`flex-1 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                      paymentMethod === pm
                        ? 'border-[#168A55] bg-emerald-50 text-[#168A55]'
                        : 'border-[#E4EBE6] text-slate-600'
                    }`}
                  >
                    {pm} (Demo)
                  </button>
                ))}
              </div>

              <div className="space-y-1 text-xs pt-2 border-t border-slate-100">
                <div className="flex justify-between text-slate-600">
                  <span>Item Subtotal</span>
                  <span>{formatINR(subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Delivery Fee</span>
                  <span>{deliveryFee === 0 ? 'FREE' : formatINR(deliveryFee)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Sample GST (5%)</span>
                  <span>{formatINR(tax)}</span>
                </div>
                <div className="flex justify-between font-extrabold text-sm text-[#172B4D] pt-1">
                  <span>Total (Demo)</span>
                  <span>{formatINR(subtotal + deliveryFee + tax)}</span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#FF9F1C] hover:bg-[#E58C12] text-white font-bold text-xs cursor-pointer"
              >
                Place Demo Food Order & Track →
              </button>
            </form>
          )}
        </aside>
      </div>

      {/* Customization Modal */}
      <Modal
        open={!!customItem}
        onClose={() => setCustomItem(null)}
        title={customItem ? `Customize ${customItem.name}` : 'Customize Dish'}
      >
        {customItem && (
          <form onSubmit={handleConfirmAdd} className="space-y-4">
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-600">Choose Option</div>
              {customItem.customizations?.map((opt) => (
                <label
                  key={opt}
                  className="flex items-center gap-2.5 p-2.5 rounded-xl border border-[#E4EBE6] text-xs font-medium cursor-pointer"
                >
                  <input
                    type="radio"
                    name="custOpt"
                    checked={selectedCustom === opt}
                    onChange={() => setSelectedCustom(opt)}
                    className="accent-[#168A55]"
                  />
                  {opt}
                </label>
              ))}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Special Kitchen Instructions (Optional)
              </label>
              <input
                type="text"
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="e.g., Less spicy, no cutlery"
                className="w-full border border-[#E4EBE6] rounded-xl px-3 py-2 text-xs"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#168A55] text-white text-xs font-bold cursor-pointer"
            >
              Add to Food Cart — {formatINR(customItem.price)}
            </button>
          </form>
        )}
      </Modal>
    </div>
  );
};

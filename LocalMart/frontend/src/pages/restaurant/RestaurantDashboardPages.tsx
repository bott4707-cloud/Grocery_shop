import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, FileText, PlusCircle, Star, Trash2, UtensilsCrossed } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatINR } from '../../utils/format';

export const RestaurantOverviewPage: React.FC = () => {
  const { currentUser, restaurants, menuItems, orders } = useApp();
  const restId = currentUser?.restaurantId || restaurants[0]?.id;
  const rest = restaurants.find((r) => r.id === restId) || restaurants[0];
  const myMenu = menuItems.filter((m) => m.restaurantId === rest.id);
  const myOrders = orders.filter((o) => o.orderType === 'food' || o.storeId === rest.id);
  const revenue = myOrders.reduce((s, o) => s + o.total, 0);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-[#10264A]">{rest.name}</h2>
          <p className="text-xs text-slate-500">
            {rest.cuisines.join(' • ')} • {rest.area}, {rest.city} • {rest.openHours}
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/restaurant/menu"
            className="px-4 py-2 rounded-xl bg-[#0866E8] text-white text-xs font-semibold"
          >
            Manage Menu ({myMenu.length})
          </Link>
          <Link
            to="/restaurant/agreements"
            className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-[#10264A]"
          >
            Partner Agreement
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs text-slate-500">Menu Dishes</div>
          <div className="text-2xl font-display font-extrabold text-[#10264A] mt-1">{myMenu.length}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs text-slate-500">Food Orders</div>
          <div className="text-2xl font-display font-extrabold text-[#0866E8] mt-1">{myOrders.length}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs text-slate-500">Demo Revenue</div>
          <div className="text-2xl font-display font-extrabold text-emerald-700 mt-1">{formatINR(revenue)}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs text-slate-500">Kitchen Rating</div>
          <div className="text-2xl font-display font-extrabold text-amber-600 mt-1 flex items-center gap-1">
            {rest.rating} <Star className="w-5 h-5 fill-current" />
          </div>
        </div>
      </div>
    </div>
  );
};

export const RestaurantMenuPage: React.FC = () => {
  const { currentUser, restaurants, menuItems, addMenuItem, deleteMenuItem, toggleMenuAvailability } =
    useApp();
  const restId = currentUser?.restaurantId || restaurants[0]?.id || 'rest-1';
  const myMenu = menuItems.filter((m) => m.restaurantId === restId);

  const [name, setName] = useState('');
  const [category, setCategory] = useState('Main Course');
  const [price, setPrice] = useState('249');
  const [isVeg, setIsVeg] = useState(true);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addMenuItem({
      restaurantId: restId,
      name: name.trim(),
      description: 'Freshly prepared to order from our local kitchen.',
      category,
      price: Number(price) || 199,
      image:
        'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=500&q=80',
      isVeg,
      isAvailable: true,
    });
    setName('');
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={handleAdd}
        className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 space-y-3"
      >
        <h3 className="font-display font-bold text-base text-[#10264A] flex items-center gap-2">
          <PlusCircle className="w-4 h-4 text-[#0866E8]" /> Add Food Item
        </h3>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Dish Name *</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Paneer Tikka Roll"
            className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Category</label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Price (₹)</label>
            <input
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
            />
          </div>
        </div>
        <label className="flex items-center gap-2 text-xs font-semibold text-emerald-700 cursor-pointer">
          <input
            type="checkbox"
            checked={isVeg}
            onChange={(e) => setIsVeg(e.target.checked)}
            className="accent-emerald-600"
          />
          Vegetarian Dish
        </label>
        <button
          type="submit"
          className="w-full py-2.5 rounded-xl bg-[#0866E8] text-white text-xs font-semibold cursor-pointer"
        >
          Add to Menu
        </button>
      </form>

      <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="px-5 py-4 border-b border-slate-100 font-display font-bold text-base text-[#10264A] flex items-center gap-2">
          <UtensilsCrossed className="w-4 h-4 text-[#FF6B00]" /> Kitchen Menu ({myMenu.length})
        </div>
        <div className="divide-y divide-slate-100">
          {myMenu.map((item) => (
            <div key={item.id} className="p-4 flex items-center justify-between gap-4">
              <div>
                <div className="font-bold text-sm text-[#10264A]">{item.name}</div>
                <div className="text-xs text-slate-500">
                  {item.category} • {item.isVeg ? 'Veg' : 'Non-Veg'} • {formatINR(item.price)}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleMenuAvailability(item.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    item.isAvailable
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {item.isAvailable ? 'Available' : 'Paused'}
                </button>
                <button
                  onClick={() => deleteMenuItem(item.id)}
                  className="p-2 rounded-lg text-slate-400 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const RestaurantOrdersPage: React.FC = () => {
  const { orders, updateOrderStatus } = useApp();
  const foodOrders = orders.filter((o) => o.orderType === 'food');

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 p-5">
        <h2 className="font-display font-bold text-lg text-[#10264A]">
          Incoming Kitchen Orders ({foodOrders.length})
        </h2>
        <p className="text-xs text-slate-500">
          Accept orders, update kitchen preparation status, and mark ready for rider pickup.
        </p>
      </div>

      {foodOrders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          No food orders yet. Place a demo order from the Food section to test kitchen workflow!
        </div>
      ) : (
        foodOrders.map((o) => (
          <div key={o.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-[#10264A]">{o.id}</span>
                <StatusBadge status={o.status} />
              </div>
              <span className="font-bold text-sm text-[#10264A]">{formatINR(o.total)}</span>
            </div>
            <div className="text-xs text-slate-600">
              {o.items.map((i) => `${i.quantity}× ${i.productName}`).join(', ')}
            </div>
            <div className="flex flex-wrap gap-2 justify-end">
              {o.status === 'Pending' && (
                <>
                  <button
                    onClick={() => updateOrderStatus(o.id, 'Cancelled', 'Declined by kitchen')}
                    className="px-3 py-1.5 rounded-xl border border-rose-200 text-rose-700 text-xs font-semibold cursor-pointer"
                  >
                    Reject
                  </button>
                  <button
                    onClick={() => updateOrderStatus(o.id, 'Confirmed', 'Accepted by kitchen')}
                    className="px-3.5 py-1.5 rounded-xl bg-[#0866E8] text-white text-xs font-semibold cursor-pointer"
                  >
                    Accept Order
                  </button>
                </>
              )}
              {o.status === 'Confirmed' && (
                <button
                  onClick={() => updateOrderStatus(o.id, 'Preparing', 'Chef preparing order')}
                  className="px-3.5 py-1.5 rounded-xl bg-[#FF6B00] text-white text-xs font-semibold cursor-pointer"
                >
                  Start Preparing
                </button>
              )}
              {o.status === 'Preparing' && (
                <button
                  onClick={() => updateOrderStatus(o.id, 'Dispatched', 'Ready & handed to food rider')}
                  className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                >
                  Ready & Dispatch Rider
                </button>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export const RestaurantAgreementsPage: React.FC = () => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
      <div className="flex items-center gap-3">
        <FileText className="w-6 h-6 text-[#0866E8]" />
        <div>
          <h2 className="font-display font-bold text-lg text-[#10264A]">
            Restaurant Partner Agreement
          </h2>
          <p className="text-xs text-slate-500">
            Review and record demo consent in the Agreement Centre.
          </p>
        </div>
      </div>
      <Link
        to="/agreements/agr-restaurant"
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0866E8] text-white text-xs font-semibold"
      >
        <CheckCircle2 className="w-4 h-4" /> Open Restaurant Partner Agreement
      </Link>
    </div>
  );
};

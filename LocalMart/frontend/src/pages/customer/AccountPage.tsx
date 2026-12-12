import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, Package, ShieldCheck, Store, User } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const AccountPage: React.FC = () => {
  const { currentUser, updateCurrentUser, orders, wishlist, quickDemoLogin } = useApp();

  const [name, setName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [city, setCity] = useState(currentUser?.city || 'Bengaluru');
  const [address, setAddress] = useState(currentUser?.address || '');

  if (!currentUser) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <User className="w-12 h-12 text-[#168A55] mx-auto" />
        <h1 className="text-2xl font-display font-bold text-[#172B4D]">You are not signed in</h1>
        <p className="text-sm text-slate-500">
          Sign in to manage your profile, track orders, and view saved items.
        </p>
        <Link
          to="/login"
          className="inline-block px-6 py-3 rounded-xl bg-[#168A55] text-white font-semibold text-sm"
        >
          Sign In
        </Link>
      </div>
    );
  }

  const myOrders = orders.filter((o) => o.customerId === currentUser.id);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateCurrentUser({ name, phone, city, address });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#172B4D]">
            My Account
          </h1>
          <p className="text-sm text-slate-500">
            Signed in as {currentUser.email} ({currentUser.role})
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to="/orders"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#E4EBE6] text-xs font-semibold text-[#172B4D] hover:border-[#168A55]"
          >
            <Package className="w-4 h-4 text-[#168A55]" /> My Orders ({myOrders.length})
          </Link>
          <Link
            to="/wishlist"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#E4EBE6] text-xs font-semibold text-[#172B4D] hover:border-[#168A55]"
          >
            <Heart className="w-4 h-4 text-rose-500" /> Wishlist ({wishlist.length})
          </Link>
        </div>
      </div>

      <div className="grid md:grid-cols-12 gap-6">
        <form
          onSubmit={handleSave}
          className="md:col-span-7 bg-white rounded-2xl border border-[#E4EBE6] p-6 space-y-4"
        >
          <h2 className="font-display font-bold text-lg text-[#172B4D]">Profile Details</h2>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#168A55]"
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Phone</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#168A55]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">City</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#168A55]"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Default Delivery Address
            </label>
            <textarea
              rows={3}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#168A55]"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-[#168A55] hover:bg-[#116B45] text-white text-sm font-semibold cursor-pointer"
          >
            Save Changes
          </button>
        </form>

        <div className="md:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-[#E4EBE6] p-6 space-y-3">
            <h2 className="font-display font-bold text-base text-[#172B4D]">
              Demo Role Dashboards
            </h2>
            <p className="text-xs text-slate-500">
              Switch roles anytime to test Seller and Admin workflows in this frontend prototype.
            </p>
            <Link
              to="/seller"
              onClick={() => quickDemoLogin('seller', 'store-1')}
              className="flex items-center justify-between p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[#168A55] font-semibold text-sm hover:bg-blue-100/70"
            >
              <span className="flex items-center gap-2">
                <Store className="w-4 h-4" /> Open Seller Dashboard
              </span>
              <span>→</span>
            </Link>
            <Link
              to="/admin"
              onClick={() => quickDemoLogin('admin')}
              className="flex items-center justify-between p-3.5 rounded-xl bg-orange-50 border border-orange-100 text-[#FF9F1C] font-semibold text-sm hover:bg-orange-100/70"
            >
              <span className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" /> Open Admin Console
              </span>
              <span>→</span>
            </Link>
          </div>

          <div className="bg-white rounded-2xl border border-[#E4EBE6] p-6 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
              <MapPin className="w-3.5 h-3.5 text-[#FF9F1C]" /> Saved Address
            </div>
            <p className="text-sm text-slate-700">{currentUser.address || 'No address saved yet.'}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

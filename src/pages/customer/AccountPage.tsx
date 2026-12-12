import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  CreditCard,
  FileText,
  Heart,
  HelpCircle,
  LogOut,
  MapPin,
  Package,
  Plus,
  Trash2,
  User,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatDateTime, formatINR } from '../../utils/format';

export const AccountPage: React.FC = () => {
  const {
    currentUser,
    updateCurrentUser,
    orders,
    wishlist,
    savedAddresses,
    addSavedAddress,
    removeSavedAddress,
    setDefaultAddress,
    logout,
  } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  const [name, setName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [city, setCity] = useState(currentUser?.city || 'Bengaluru');
  const [address, setAddress] = useState(currentUser?.address || '');

  const [newAddrLabel, setNewAddrLabel] = useState('Home');
  const [newAddrText, setNewAddrText] = useState('');

  if (!currentUser) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <User className="w-12 h-12 text-[#168A55] mx-auto" />
        <h1 className="text-2xl font-display font-bold text-[#172B4D]">Sign in required</h1>
        <p className="text-sm text-[#66756D]">
          Sign in to view your individual profile, saved addresses, orders, and wishlist.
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
  const isAddressesRoute = location.pathname === '/account/addresses';

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateCurrentUser({ name, phone, city, address });
  };

  const handleAddAddr = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddrText.trim()) return;
    addSavedAddress(newAddrLabel, newAddrText);
    setNewAddrText('');
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#168A55] mb-1">
            Isolated User Account • ID: {currentUser.id}
          </span>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#172B4D]">
            {currentUser.name}
          </h1>
          <p className="text-sm text-[#66756D]">
            {currentUser.email} ({currentUser.role})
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
          <button
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-[#DC2626] hover:bg-rose-100 cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </div>

      {/* Account Sub-Navigation */}
      <div className="flex flex-wrap gap-2">
        <Link
          to="/account/profile"
          className={`px-4 py-2 rounded-xl text-xs font-semibold border ${
            !isAddressesRoute
              ? 'bg-[#168A55] text-white border-[#168A55]'
              : 'bg-white text-[#263A32] border-[#E4EBE6]'
          }`}
        >
          Profile & Payment History
        </Link>
        <Link
          to="/account/addresses"
          className={`px-4 py-2 rounded-xl text-xs font-semibold border ${
            isAddressesRoute
              ? 'bg-[#168A55] text-white border-[#168A55]'
              : 'bg-white text-[#263A32] border-[#E4EBE6]'
          }`}
        >
          Saved Addresses ({savedAddresses.length})
        </Link>
        <Link
          to="/notifications"
          className="px-4 py-2 rounded-xl text-xs font-semibold bg-white text-[#263A32] border border-[#E4EBE6] inline-flex items-center gap-1.5"
        >
          <Bell className="w-3.5 h-3.5 text-[#168A55]" /> Notifications
        </Link>
        <Link
          to="/agreements"
          className="px-4 py-2 rounded-xl text-xs font-semibold bg-white text-[#263A32] border border-[#E4EBE6] inline-flex items-center gap-1.5"
        >
          <FileText className="w-3.5 h-3.5 text-[#172B4D]" /> Agreements
        </Link>
        <Link
          to="/support"
          className="px-4 py-2 rounded-xl text-xs font-semibold bg-white text-[#263A32] border border-[#E4EBE6] inline-flex items-center gap-1.5"
        >
          <HelpCircle className="w-3.5 h-3.5 text-[#FF9F1C]" /> Support
        </Link>
      </div>

      {isAddressesRoute ? (
        <div className="grid md:grid-cols-12 gap-6">
          <form
            onSubmit={handleAddAddr}
            className="md:col-span-5 bg-white rounded-2xl border border-[#E4EBE6] p-6 space-y-4 h-fit"
          >
            <h2 className="font-display font-bold text-lg text-[#172B4D] flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#168A55]" /> Add New Address
            </h2>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Label</label>
              <select
                value={newAddrLabel}
                onChange={(e) => setNewAddrLabel(e.target.value)}
                className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2 text-sm"
              >
                <option>Home</option>
                <option>Office</option>
                <option>Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Full Address *
              </label>
              <textarea
                rows={3}
                required
                value={newAddrText}
                onChange={(e) => setNewAddrText(e.target.value)}
                placeholder="Flat/House No, Street, Area, City, Pincode"
                className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#168A55] hover:bg-[#116B45] text-white text-xs font-semibold cursor-pointer"
            >
              Save Address
            </button>
          </form>

          <div className="md:col-span-7 space-y-3">
            <h2 className="font-display font-bold text-lg text-[#172B4D]">
              Your Saved Addresses
            </h2>
            {savedAddresses.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#E4EBE6] p-6 text-sm text-[#66756D]">
                No saved addresses yet.
              </div>
            ) : (
              savedAddresses.map((addr) => (
                <div
                  key={addr.id}
                  className="bg-white rounded-2xl border border-[#E4EBE6] p-4 flex items-start justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-[#168A55]" />
                      <span className="font-bold text-sm text-[#172B4D]">{addr.label}</span>
                      {addr.isDefault && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-[#15803D]">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#66756D]">{addr.address}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {!addr.isDefault && (
                      <button
                        onClick={() => setDefaultAddress(addr.id)}
                        className="px-3 py-1.5 rounded-lg border border-[#E4EBE6] text-xs font-semibold text-[#168A55] cursor-pointer"
                      >
                        Set Default
                      </button>
                    )}
                    <button
                      onClick={() => removeSavedAddress(addr.id)}
                      className="p-1.5 text-slate-400 hover:text-[#DC2626] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        <div className="grid md:grid-cols-12 gap-6">
          <form
            onSubmit={handleSave}
            className="md:col-span-6 bg-white rounded-2xl border border-[#E4EBE6] p-6 space-y-4"
          >
            <h2 className="font-display font-bold text-lg text-[#172B4D]">Personal Profile</h2>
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
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#168A55]"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-[#168A55] hover:bg-[#116B45] text-white text-sm font-semibold cursor-pointer"
            >
              Save Profile
            </button>
          </form>

          {/* User-Scoped Payment History (Demo) */}
          <div className="md:col-span-6 bg-white rounded-2xl border border-[#E4EBE6] p-6 space-y-4">
            <h2 className="font-display font-bold text-lg text-[#172B4D] flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-[#168A55]" /> Payment History (Demo)
            </h2>
            {myOrders.length === 0 ? (
              <p className="text-xs text-[#66756D]">
                No demo transactions for this account yet.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 text-xs">
                {myOrders.slice(0, 6).map((o) => (
                  <div key={o.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div>
                      <div className="font-bold text-[#172B4D]">
                        {o.id} • {o.paymentMethod}
                      </div>
                      <div className="text-[#66756D]">{formatDateTime(o.createdAt)}</div>
                    </div>
                    <div className="font-bold text-[#168A55]">{formatINR(o.total)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

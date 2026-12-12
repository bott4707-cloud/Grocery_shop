import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  Bike,
  FileText,
  Heart,
  HelpCircle,
  LayoutDashboard,
  Lock,
  LogOut,
  Package,
  ShieldCheck,
  ShoppingBag,
  Store,
  User,
  UtensilsCrossed,
  Wallet,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { UserRole } from '../../types';
import { formatINR } from '../../utils/format';

export const SystemDashboardPage: React.FC = () => {
  const {
    currentUser,
    orders,
    products,
    wishlist,
    notifications,
    stores,
    restaurants,
    quickDemoLogin,
    logout,
  } = useApp();
  const navigate = useNavigate();

  // Login Gate when signed out
  if (!currentUser) {
    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 py-14 flex items-center justify-center">
        <div className="bg-white rounded-3xl border border-[#E4EBE6] shadow-lg max-w-lg w-full p-8 text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-[#172B4D] text-white flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7 text-[#FF9F1C]" />
          </div>
          <div>
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-50 text-[#168A55] mb-2">
              Login-Based System Dashboard
            </span>
            <h1 className="text-2xl font-display font-bold text-[#172B4D]">
              Sign In to Access Your Dashboard
            </h1>
            <p className="text-sm text-[#66756D] mt-1.5">
              Choose a demo role below or sign in via the login page to unlock your personalized LocalMart workspace.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-left">
            {(
              [
                { role: 'customer', label: 'Customer', icon: <User className="w-4 h-4 text-[#168A55]" /> },
                { role: 'seller', label: 'Seller Hub', icon: <Store className="w-4 h-4 text-[#168A55]" /> },
                { role: 'restaurant', label: 'Restaurant', icon: <UtensilsCrossed className="w-4 h-4 text-[#FF9F1C]" /> },
                { role: 'delivery', label: 'Delivery', icon: <Bike className="w-4 h-4 text-[#2563EB]" /> },
                { role: 'admin', label: 'Admin', icon: <ShieldCheck className="w-4 h-4 text-[#172B4D]" /> },
              ] as { role: UserRole; label: string; icon: React.ReactNode }[]
            ).map((item) => (
              <button
                key={item.role}
                onClick={() => quickDemoLogin(item.role)}
                className="p-3 rounded-xl border border-[#E4EBE6] hover:border-[#168A55] hover:bg-emerald-50/50 flex items-center gap-2 text-xs font-bold text-[#172B4D] cursor-pointer"
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </div>

          <Link
            to="/login"
            className="block w-full py-3 rounded-xl bg-[#168A55] hover:bg-[#116B45] text-white text-sm font-semibold"
          >
            Go to Full Login Page
          </Link>
        </div>
      </div>
    );
  }

  const unreadNotifs = notifications.filter((n) => !n.isRead).length;
  const myOrders = orders.filter((o) =>
    currentUser.role === 'customer' ? o.customerId === currentUser.id : true
  );
  const totalVolume = myOrders.reduce((s, o) => s + o.total, 0);

  const roleCards: Record<
    UserRole,
    { title: string; desc: string; to: string; icon: React.ReactNode }[]
  > = {
    customer: [
      { title: 'My Orders & Tracking', desc: `${myOrders.length} orders • Live Valmo & Blinkit tracking`, to: '/orders', icon: <Package className="w-5 h-5 text-[#168A55]" /> },
      { title: 'Quick Grocery (15m)', desc: 'Fresh vegetables, dairy & daily essentials', to: '/grocery', icon: <ShoppingBag className="w-5 h-5 text-[#168A55]" /> },
      { title: 'Food & Restaurants', desc: `${restaurants.length} local kitchens open now`, to: '/food', icon: <UtensilsCrossed className="w-5 h-5 text-[#FF9F1C]" /> },
      { title: 'Saved Wishlist', desc: `${wishlist.length} saved product(s)`, to: '/wishlist', icon: <Heart className="w-5 h-5 text-rose-500" /> },
      { title: 'Notifications', desc: `${unreadNotifs} unread update(s)`, to: '/notifications', icon: <Bell className="w-5 h-5 text-[#2563EB]" /> },
      { title: 'Agreements & Support', desc: 'Consent records & help centre', to: '/agreements', icon: <FileText className="w-5 h-5 text-[#172B4D]" /> },
    ],
    seller: [
      { title: 'Seller Command Center', desc: 'Sales, tasks & account health overview', to: '/seller', icon: <LayoutDashboard className="w-5 h-5 text-[#168A55]" /> },
      { title: 'Catalogue & Bulk Upload', desc: `${products.length} marketplace listings`, to: '/seller/products', icon: <Package className="w-5 h-5 text-[#168A55]" /> },
      { title: 'Orders & Fulfilment', desc: 'Picking, packing & OTP verification', to: '/seller/orders/new', icon: <ShoppingBag className="w-5 h-5 text-[#FF9F1C]" /> },
      { title: 'Finance & Payouts', desc: 'Commissions, settlements & CSV export', to: '/seller/finance', icon: <Wallet className="w-5 h-5 text-[#168A55]" /> },
      { title: 'Returns & Performance', desc: 'Disputes, health score & tips', to: '/seller/returns', icon: <ShieldCheck className="w-5 h-5 text-[#2563EB]" /> },
      { title: 'Marketing & Agreements', desc: 'Campaigns, coupons & seller terms', to: '/seller/marketing', icon: <FileText className="w-5 h-5 text-[#172B4D]" /> },
    ],
    restaurant: [
      { title: 'Kitchen Overview', desc: 'Live dishes, ratings & revenue', to: '/restaurant/dashboard', icon: <UtensilsCrossed className="w-5 h-5 text-[#168A55]" /> },
      { title: 'Menu Management', desc: 'Add, pause & edit veg/non-veg dishes', to: '/restaurant/menu', icon: <LayoutDashboard className="w-5 h-5 text-[#FF9F1C]" /> },
      { title: 'Incoming Food Orders', desc: 'Accept, prepare & dispatch food', to: '/restaurant/orders', icon: <ShoppingBag className="w-5 h-5 text-[#168A55]" /> },
      { title: 'Partner Agreement', desc: 'Review restaurant terms & consent', to: '/restaurant/agreements', icon: <FileText className="w-5 h-5 text-[#172B4D]" /> },
    ],
    delivery: [
      { title: 'Delivery Partner Overview', desc: 'Online status, rating & demo earnings', to: '/delivery/dashboard', icon: <Bike className="w-5 h-5 text-[#168A55]" /> },
      { title: 'Active Delivery Tasks', desc: 'Accept pickups, verify OTP & report issues', to: '/delivery/tasks', icon: <Package className="w-5 h-5 text-[#FF9F1C]" /> },
      { title: 'Delivery History', desc: 'Completed & rescheduled drops', to: '/delivery/history', icon: <FileText className="w-5 h-5 text-[#172B4D]" /> },
    ],
    admin: [
      { title: 'Admin Overview', desc: `${stores.length} stores • ${orders.length} orders`, to: '/admin', icon: <ShieldCheck className="w-5 h-5 text-[#168A55]" /> },
      { title: 'Manage Sellers & Apps', desc: 'Approve shops & verify sellers', to: '/admin/applications', icon: <Store className="w-5 h-5 text-[#FF9F1C]" /> },
      { title: 'Orders & Catalog', desc: 'Monitor orders, products & categories', to: '/admin/orders', icon: <Package className="w-5 h-5 text-[#168A55]" /> },
      { title: 'Agreements & Support', desc: 'Audit consent logs & resolve tickets', to: '/admin/agreements', icon: <HelpCircle className="w-5 h-5 text-[#2563EB]" /> },
    ],
  };

  const modules = roleCards[currentUser.role] || roleCards.customer;

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Authenticated Session Banner */}
      <div className="bg-gradient-to-r from-[#172B4D] to-[#168A55] text-white rounded-3xl p-6 sm:p-8 flex flex-wrap items-center justify-between gap-6 shadow-sm">
        <div className="space-y-1.5">
          <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-white/15 text-emerald-200">
            Authenticated {currentUser.role.toUpperCase()} Session (Demo)
          </span>
          <h1 className="text-2xl sm:text-3xl font-display font-extrabold">
            Welcome, {currentUser.name}
          </h1>
          <p className="text-xs sm:text-sm text-slate-200">
            {currentUser.email} • {currentUser.city || 'Bengaluru'} • {myOrders.length} tracked order(s) ({formatINR(totalVolume)})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['customer', 'seller', 'restaurant', 'delivery', 'admin'] as UserRole[]).map((r) => (
            <button
              key={r}
              onClick={() => quickDemoLogin(r, r === 'seller' ? 'store-1' : undefined)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize cursor-pointer transition-colors ${
                currentUser.role === r
                  ? 'bg-[#FF9F1C] text-white'
                  : 'bg-white/15 hover:bg-white/25 text-white'
              }`}
            >
              {r}
            </button>
          ))}
          <button
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-rose-500/80 hover:bg-rose-600 text-white text-xs font-semibold cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </div>

      {/* Role-Specific Module Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {modules.map((mod) => (
          <Link
            key={mod.title}
            to={mod.to}
            className="group bg-white rounded-2xl border border-[#E4EBE6] hover:border-[#168A55] p-5 flex items-start justify-between gap-4 shadow-xs hover:shadow-md transition-all"
          >
            <div className="space-y-1.5">
              <div className="w-10 h-10 rounded-xl bg-[#F7F9F7] border border-[#E4EBE6] flex items-center justify-center">
                {mod.icon}
              </div>
              <h2 className="font-display font-bold text-base text-[#172B4D] group-hover:text-[#168A55]">
                {mod.title}
              </h2>
              <p className="text-xs text-[#66756D]">{mod.desc}</p>
            </div>
            <ArrowRight className="w-4 h-4 text-[#66756D] group-hover:text-[#168A55] shrink-0 mt-1" />
          </Link>
        ))}
      </div>
    </div>
  );
};

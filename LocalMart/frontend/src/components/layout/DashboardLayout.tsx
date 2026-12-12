import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Bell,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  Store,
  UserCheck,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { UserRole } from '../../types';

export interface SidebarNavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  badge?: number;
  end?: boolean;
}

interface DashboardLayoutProps {
  role: Extract<UserRole, 'seller' | 'restaurant' | 'delivery' | 'admin'>;
  title: string;
  navItems: SidebarNavItem[];
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  role,
  title,
  navItems,
}) => {
  const { currentUser, stores, notifications, quickDemoLogin, logout } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sellerSearch, setSellerSearch] = useState('');
  const [workspaceType, setWorkspaceType] = useState<'grocery' | 'general' | 'restaurant' | 'wholesale'>('grocery');
  const navigate = useNavigate();
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const isAuthorized = currentUser?.role === role;

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-[#F7F9F7] flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-xl border border-[#E4EBE6] max-w-md w-full p-8 text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-[#172B4D] text-white flex items-center justify-center mx-auto">
            {role === 'seller' ? (
              <Store className="w-7 h-7 text-[#FF9F1C]" />
            ) : (
              <ShieldCheck className="w-7 h-7 text-[#FF9F1C]" />
            )}
          </div>
          <div>
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-50 text-[#168A55] mb-2">
              Role-Protected Dashboard (Demo)
            </span>
            <h1 className="text-2xl font-display font-bold text-[#172B4D]">
              {role === 'seller' ? 'Seller Sign-In Required' : 'Admin Sign-In Required'}
            </h1>
            <p className="text-sm text-slate-500 mt-1.5">
              {currentUser
                ? `You are currently signed in as ${currentUser.name} (${currentUser.role}). Switch to a ${role} account to access ${title}.`
                : `Sign in as a ${role} to manage your LocalMart ${role === 'seller' ? 'shop & orders' : 'marketplace'}.`}
            </p>
          </div>

          {role === 'seller' ? (
            <div className="space-y-2.5 text-left">
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Quick Demo Seller Accounts
              </div>
              {stores.slice(0, 3).map((s) => (
                <button
                  key={s.id}
                  onClick={() => quickDemoLogin('seller', s.id)}
                  className="w-full flex items-center justify-between p-3 rounded-xl border border-[#E4EBE6] hover:border-[#168A55] hover:bg-emerald-50/50 transition-all text-left cursor-pointer"
                >
                  <div>
                    <div className="text-sm font-bold text-[#172B4D]">{s.name}</div>
                    <div className="text-xs text-slate-500">
                      {s.ownerName} • {s.city}
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-[#168A55]">Enter →</span>
                </button>
              ))}
            </div>
          ) : (
            <button
              onClick={() => quickDemoLogin(role)}
              className="w-full py-3 rounded-xl bg-[#168A55] hover:bg-[#116B45] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <UserCheck className="w-4 h-4" />
              Sign In as Demo {role.charAt(0).toUpperCase() + role.slice(1)}
            </button>
          )}

          <div className="pt-2 flex items-center justify-between text-xs text-slate-500 border-t border-slate-100">
            <Link to="/login" className="text-[#168A55] font-semibold hover:underline">
              Full Login Page
            </Link>
            <Link to="/" className="hover:text-slate-800">
              ← Back to Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const activeStore =
    role === 'seller' ? stores.find((s) => s.id === currentUser.storeId) || stores[0] : null;

  const SidebarContent = (
    <div className="flex flex-col h-full bg-[#172B4D] text-white">
      {/* Brand */}
      <div className="p-5 border-b border-white/10 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#168A55] flex items-center justify-center font-display font-extrabold text-lg">
            L
          </div>
          <div>
            <div className="font-display font-bold text-base leading-tight">
              Local<span className="text-[#FF9F1C]">Mart</span>
            </div>
            <div className="text-[10px] text-slate-300 uppercase tracking-wider">
              {role === 'seller' ? 'Seller Hub' : 'Admin Console'}
            </div>
          </div>
        </Link>
        <button
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg hover:bg-white/10"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Active Profile Card */}
      <div className="mx-3 mt-4 p-3 rounded-2xl bg-white/10 border border-white/10">
        <div className="text-[10px] uppercase tracking-wider text-sky-300 font-bold">
          {role === 'seller' ? 'Active Shop' : 'Signed In Admin'}
        </div>
        <div className="text-sm font-bold text-white truncate mt-0.5">
          {activeStore ? activeStore.name : currentUser.name}
        </div>
        {role === 'seller' && (
          <div className="mt-2 space-y-1.5">
            <select
              value={activeStore?.id}
              onChange={(e) => quickDemoLogin('seller', e.target.value)}
              className="w-full text-xs bg-[#10203B] text-slate-200 rounded-lg px-2 py-1.5 border border-white/15 focus:outline-none cursor-pointer"
            >
              {stores.map((s) => (
                <option key={s.id} value={s.id}>
                  Store: {s.name}
                </option>
              ))}
            </select>
            <select
              value={workspaceType}
              onChange={(e) =>
                setWorkspaceType(e.target.value as 'grocery' | 'general' | 'restaurant' | 'wholesale')
              }
              aria-label="Seller workspace type"
              className="w-full text-[11px] bg-[#10203B] text-emerald-300 rounded-lg px-2 py-1.5 border border-white/15 focus:outline-none cursor-pointer"
            >
              <option value="grocery">Type: Grocery Seller</option>
              <option value="general">Type: General E-Commerce</option>
              <option value="restaurant">Type: Restaurant Partner</option>
              <option value="wholesale">Type: Wholesale Vendor</option>
            </select>
          </div>
        )}
      </div>

      {/* Nav Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-[#168A55] text-white shadow-sm'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <span className="flex items-center gap-2.5 truncate">
              {item.icon}
              <span className="truncate">{item.label}</span>
            </span>
            {item.badge !== undefined && item.badge > 0 && (
              <span className="bg-[#FF9F1C] text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                {item.badge}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer Actions */}
      <div className="p-3 border-t border-white/10 space-y-1.5">
        <Link
          to="/"
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" /> View Customer Storefront
        </Link>
        <button
          onClick={() => {
            logout();
            navigate('/login');
          }}
          className="w-full flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium text-rose-300 hover:bg-rose-500/20 cursor-pointer"
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F7F9F7]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-68 max-w-[80vw] h-full shadow-2xl">{SidebarContent}</div>
          <div
            className="flex-1 bg-slate-900/50"
            onClick={() => setSidebarOpen(false)}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white border-b border-[#E4EBE6] px-4 lg:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[#E4EBE6] text-slate-700 hover:bg-slate-50"
              aria-label="Open sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-lg font-display font-bold text-[#172B4D] leading-tight">
                {title}
              </h1>
              <p className="text-xs text-slate-500">
                Simulated {role} workspace • Changes persist in LocalStorage
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {role === 'seller' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  navigate(`/seller/products?q=${encodeURIComponent(sellerSearch.trim())}`);
                }}
                className="hidden md:flex items-center relative"
              >
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3" />
                <input
                  type="text"
                  value={sellerSearch}
                  onChange={(e) => setSellerSearch(e.target.value)}
                  placeholder="Search SKU, product..."
                  className="border border-[#E4EBE6] rounded-xl pl-8 pr-3 py-1.5 text-xs w-48 focus:outline-none focus:border-[#168A55]"
                />
              </form>
            )}
            <Link
              to={role === 'seller' ? '/seller/support' : '/notifications'}
              className="relative p-2 rounded-xl border border-[#E4EBE6] text-[#263A32] hover:bg-emerald-50"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#FF9F1C] text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </Link>
            <button
              onClick={() => {
                quickDemoLogin('customer');
                navigate('/');
              }}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E4EBE6] text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Customer View
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8 w-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

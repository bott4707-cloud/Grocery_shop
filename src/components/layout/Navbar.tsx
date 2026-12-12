import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Bike,
  MapPin,
  Search,
  ShoppingCart,
  Heart,
  User,
  Store,
  ShieldCheck,
  ChevronDown,
  LogOut,
  Package,
  Menu,
  X,
  Home,
  Grid,
  UtensilsCrossed,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

const CITIES = ['All Cities', 'Bengaluru', 'Mumbai', 'Pune', 'New Delhi', 'Kolkata', 'Hyderabad', 'Noida', 'Jaipur'];

export const Navbar: React.FC = () => {
  const {
    currentUser,
    selectedCity,
    setSelectedCity,
    cart,
    wishlist,
    categories,
    products,
    restaurants,
    notifications,
    addRecentSearch,
    quickDemoLogin,
    logout,
  } = useApp();
  const [query, setQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const isCategoriesActive =
    location.pathname === '/categories' || location.pathname.startsWith('/category/');

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const unreadNotifications = notifications.filter((n) => !n.isRead).length;

  const suggestions = query.trim().length >= 2
    ? [
        ...products
          .filter((p) => p.name.toLowerCase().includes(query.toLowerCase()))
          .slice(0, 4)
          .map((p) => ({ label: p.name, type: 'Product', to: `/product/${p.id}` })),
        ...restaurants
          .filter((r) => r.name.toLowerCase().includes(query.toLowerCase()))
          .slice(0, 2)
          .map((r) => ({ label: r.name, type: 'Restaurant', to: `/restaurant/${r.id}` })),
      ]
    : [];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) addRecentSearch(query.trim());
    setShowSuggestions(false);
    navigate(`/search?q=${encodeURIComponent(query.trim())}`);
    setMobileMenuOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#172B4D] text-white shadow-md">
        {/* Top Utility Strip */}
        <div className="bg-[#10203B] text-[11px] text-slate-300 border-b border-white/10">
          <div className="w-full px-4 sm:px-6 lg:px-8 py-1.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <span className="font-medium text-white">Shop Local • Grow Local</span>
              <span className="hidden sm:inline text-slate-400">|</span>
              <span className="hidden sm:inline text-amber-300 font-medium">
                Frontend Prototype (Demo State & LocalStorage)
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link to="/seller/register" className="hover:text-white transition-colors">
                Sell on LocalMart
              </Link>
              <span className="text-slate-500">•</span>
              <button
                onClick={() => {
                  quickDemoLogin('seller', 'store-1');
                  navigate('/seller');
                }}
                className="text-sky-300 hover:text-white font-medium transition-colors cursor-pointer"
              >
                Seller Demo
              </button>
              <span className="text-slate-500">•</span>
              <button
                onClick={() => {
                  quickDemoLogin('restaurant');
                  navigate('/restaurant/dashboard');
                }}
                className="text-emerald-300 hover:text-white font-medium transition-colors cursor-pointer"
              >
                Restaurant Demo
              </button>
              <span className="text-slate-500">•</span>
              <button
                onClick={() => {
                  quickDemoLogin('delivery');
                  navigate('/delivery/dashboard');
                }}
                className="text-amber-300 hover:text-white font-medium transition-colors cursor-pointer"
              >
                Delivery Demo
              </button>
              <span className="text-slate-500">•</span>
              <button
                onClick={() => {
                  quickDemoLogin('admin');
                  navigate('/admin');
                }}
                className="text-orange-300 hover:text-white font-medium transition-colors cursor-pointer"
              >
                Admin Demo
              </button>
            </div>
          </div>
        </div>

        {/* Main Header Bar */}
        <div className="w-full px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-3 md:gap-5">
          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-white/10"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-[#168A55] flex items-center justify-center shadow-sm font-display font-extrabold text-lg text-white">
              L
            </div>
            <div className="leading-tight">
              <div className="font-display font-extrabold text-lg tracking-tight text-white">
                Local<span className="text-[#FF9F1C]">Mart</span>
              </div>
              <div className="hidden sm:block text-[10px] text-slate-300 tracking-wide">
                NEIGHBORHOOD MARKETPLACE
              </div>
            </div>
          </Link>

          {/* Location Selector */}
          <div className="hidden lg:flex items-center gap-1.5 bg-white/10 hover:bg-white/15 px-3 py-2 rounded-xl border border-white/10 transition-colors">
            <MapPin className="w-4 h-4 text-[#FF9F1C] shrink-0" />
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              aria-label="Select city"
              className="bg-transparent text-xs font-medium text-white focus:outline-none cursor-pointer"
            >
              {CITIES.map((city) => (
                <option key={city} value={city} className="text-slate-900">
                  {city}
                </option>
              ))}
            </select>
          </div>

          {/* Search Bar with Live Suggestions */}
          <form onSubmit={handleSearch} className="flex-1 hidden md:flex items-center relative">
            <div className="relative w-full flex">
              <input
                type="text"
                value={query}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 180)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                placeholder="Search products, groceries, restaurants, dishes, brands..."
                className="w-full bg-white text-slate-900 placeholder:text-slate-400 text-sm px-4 py-2.5 rounded-l-xl focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="bg-white text-slate-400 hover:text-slate-700 px-2 cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                type="submit"
                className="bg-[#FF9F1C] hover:bg-[#E58C12] text-white px-5 rounded-r-xl flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Search"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-1.5 bg-white text-slate-800 rounded-2xl shadow-xl border border-[#E4EBE6] py-1.5 z-50">
                {suggestions.map((sug, i) => (
                  <Link
                    key={i}
                    to={sug.to}
                    onClick={() => setShowSuggestions(false)}
                    className="flex items-center justify-between px-4 py-2 text-xs hover:bg-emerald-50"
                  >
                    <span className="font-semibold text-[#172B4D] truncate">{sug.label}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                      {sug.type}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </form>

          {/* Right Actions */}
          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            {/* Notifications */}
            <Link
              to="/notifications"
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-2 rounded-xl hover:bg-white/10 transition-colors relative"
              title="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-0.5 right-0.5 bg-[#FF9F1C] text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {unreadNotifications}
                </span>
              )}
            </Link>

            {/* Wishlist */}
            <Link
              to="/wishlist"
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-2 rounded-xl hover:bg-white/10 transition-colors relative"
              title="Wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlist.length > 0 && (
                <span className="absolute -top-0.5 right-0.5 bg-[#FF9F1C] text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {/* Account Dropdown */}
            <div className="relative">
              <button
                onClick={() => setAccountOpen(!accountOpen)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 transition-colors cursor-pointer"
              >
                <User className="w-4 h-4 text-sky-300" />
                <div className="hidden sm:block text-left leading-tight">
                  <div className="text-[10px] text-slate-300">
                    {currentUser ? `${currentUser.role.toUpperCase()}` : 'Sign In'}
                  </div>
                  <div className="text-xs font-semibold max-w-[110px] truncate">
                    {currentUser ? currentUser.name.split(' ')[0] : 'Account'}
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-300" />
              </button>

              {accountOpen && (
                <div
                  className="absolute right-0 mt-2 w-64 bg-white text-slate-800 rounded-2xl shadow-xl border border-[#E4EBE6] py-2 z-50"
                  onMouseLeave={() => setAccountOpen(false)}
                >
                  {currentUser ? (
                    <>
                      <div className="px-4 py-2.5 border-b border-slate-100">
                        <div className="font-bold text-sm text-[#172B4D] truncate">
                          {currentUser.name}
                        </div>
                        <div className="text-xs text-slate-500 truncate">{currentUser.email}</div>
                        <span className="inline-block mt-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-[#168A55]">
                          {currentUser.role} session
                        </span>
                      </div>
                      <Link
                        to="/dashboard"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm font-semibold text-[#168A55] hover:bg-emerald-50"
                      >
                        <Grid className="w-4 h-4" /> System Dashboard
                      </Link>
                      <Link
                        to="/account"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-slate-50"
                      >
                        <User className="w-4 h-4 text-slate-500" /> My Account
                      </Link>
                      <Link
                        to="/orders"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-slate-50"
                      >
                        <Package className="w-4 h-4 text-slate-500" /> My Orders
                      </Link>
                      <Link
                        to="/wishlist"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-slate-50"
                      >
                        <Heart className="w-4 h-4 text-slate-500" /> Wishlist ({wishlist.length})
                      </Link>
                      <div className="my-1 border-t border-slate-100" />
                      <div className="px-4 py-1 text-[10px] font-bold uppercase text-slate-400">
                        Switch Dashboard Role
                      </div>
                      <button
                        onClick={() => {
                          quickDemoLogin('seller', 'store-1');
                          setAccountOpen(false);
                          navigate('/seller');
                        }}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-left hover:bg-emerald-50 text-[#168A55] font-medium cursor-pointer"
                      >
                        <Store className="w-4 h-4" /> Seller Dashboard
                      </button>
                      <button
                        onClick={() => {
                          quickDemoLogin('restaurant');
                          setAccountOpen(false);
                          navigate('/restaurant/dashboard');
                        }}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-left hover:bg-emerald-50 text-emerald-700 font-medium cursor-pointer"
                      >
                        <UtensilsCrossed className="w-4 h-4" /> Restaurant Partner
                      </button>
                      <button
                        onClick={() => {
                          quickDemoLogin('delivery');
                          setAccountOpen(false);
                          navigate('/delivery/dashboard');
                        }}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-left hover:bg-amber-50 text-amber-700 font-medium cursor-pointer"
                      >
                        <Bike className="w-4 h-4" /> Delivery Partner
                      </button>
                      <button
                        onClick={() => {
                          quickDemoLogin('admin');
                          setAccountOpen(false);
                          navigate('/admin');
                        }}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-left hover:bg-orange-50 text-[#FF9F1C] font-medium cursor-pointer"
                      >
                        <ShieldCheck className="w-4 h-4" /> Admin Dashboard
                      </button>
                      <div className="my-1 border-t border-slate-100" />
                      <button
                        onClick={() => {
                          logout();
                          setAccountOpen(false);
                          navigate('/login');
                        }}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-left text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" /> Sign Out
                      </button>
                    </>
                  ) : (
                    <div className="p-3 space-y-2">
                      <Link
                        to="/login"
                        onClick={() => setAccountOpen(false)}
                        className="block w-full text-center py-2 rounded-xl bg-[#168A55] text-white text-sm font-semibold hover:bg-[#116B45]"
                      >
                        Sign In
                      </Link>
                      <Link
                        to="/register"
                        onClick={() => setAccountOpen(false)}
                        className="block w-full text-center py-2 rounded-xl border border-[#E4EBE6] text-slate-700 text-sm font-semibold hover:bg-slate-50"
                      >
                        Create Customer Account
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Cart Button */}
            <Link
              to="/cart"
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#168A55] hover:bg-[#116B45] text-white font-semibold text-sm shadow-sm transition-colors relative"
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="hidden sm:inline">Cart</span>
              <span className="bg-[#FF9F1C] text-white text-xs font-bold px-1.5 py-0.2 rounded-full">
                {cartCount}
              </span>
            </Link>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="px-4 pb-3 md:hidden">
          <form onSubmit={handleSearch} className="flex">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products or local shops..."
              className="w-full bg-white text-slate-900 placeholder:text-slate-400 text-sm px-3.5 py-2 rounded-l-xl focus:outline-none"
            />
            <button
              type="submit"
              className="bg-[#FF9F1C] text-white px-4 rounded-r-xl flex items-center justify-center"
              aria-label="Search"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Category Sub-nav */}
        <nav className="bg-[#168A55] text-white/95 text-xs font-medium hidden md:block">
          <div className="w-full px-4 sm:px-6 lg:px-8 flex items-center gap-5 overflow-x-auto py-2">
            <Link
              to="/categories"
              className={`whitespace-nowrap flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-colors ${
                isCategoriesActive
                  ? 'bg-white text-[#168A55] font-bold shadow-xs'
                  : 'hover:text-white font-semibold'
              }`}
            >
              <Grid className="w-3.5 h-3.5" /> All Categories
            </Link>
            <Link
              to="/grocery"
              className="hover:text-white whitespace-nowrap bg-emerald-500/20 px-2.5 py-1 rounded-lg font-semibold"
            >
              ⚡ Grocery (15m)
            </Link>
            <Link
              to="/food"
              className="hover:text-white whitespace-nowrap bg-[#FF9F1C]/90 px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1"
            >
              <UtensilsCrossed className="w-3 h-3" /> Food
            </Link>
            <Link to="/products" className="hover:text-white whitespace-nowrap">
              All Products
            </Link>
            {categories
              .filter((c) => c.isActive)
              .slice(0, 5)
              .map((cat) => (
                <Link
                  key={cat.id}
                  to={`/category/${cat.slug}`}
                  className="hover:text-white whitespace-nowrap transition-colors"
                >
                  {cat.name}
                </Link>
              ))}
            <div className="ml-auto flex items-center gap-4">
              <Link to="/agreements" className="hover:text-white whitespace-nowrap">
                Agreements
              </Link>
              <Link to="/support" className="hover:text-white whitespace-nowrap">
                Support
              </Link>
              <Link to="/reviews" className="hover:text-white whitespace-nowrap">
                Reviews
              </Link>
            </div>
          </div>
        </nav>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white text-slate-900 border-t border-[#E4EBE6] px-4 py-4 space-y-3">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <MapPin className="w-4 h-4 text-[#168A55]" />
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="text-sm font-medium bg-slate-100 px-3 py-1.5 rounded-lg flex-1"
              >
                {CITIES.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm font-medium">
              <Link to="/categories" onClick={() => setMobileMenuOpen(false)} className="p-2 rounded-lg bg-slate-50">
                Categories
              </Link>
              <Link to="/products" onClick={() => setMobileMenuOpen(false)} className="p-2 rounded-lg bg-slate-50">
                All Products
              </Link>
              <Link to="/orders" onClick={() => setMobileMenuOpen(false)} className="p-2 rounded-lg bg-slate-50">
                My Orders
              </Link>
              <Link to="/reviews" onClick={() => setMobileMenuOpen(false)} className="p-2 rounded-lg bg-slate-50">
                Reviews
              </Link>
              <Link to="/seller/register" onClick={() => setMobileMenuOpen(false)} className="p-2 rounded-lg bg-emerald-50 text-[#168A55]">
                Sell on LocalMart
              </Link>
              <button
                onClick={() => {
                  quickDemoLogin('admin');
                  setMobileMenuOpen(false);
                  navigate('/admin');
                }}
                className="p-2 rounded-lg bg-orange-50 text-[#FF9F1C] text-left"
              >
                Admin Demo
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-[#E4EBE6] flex items-center justify-around py-2 px-1 shadow-lg">
        <Link to="/" className="flex flex-col items-center text-[11px] text-slate-600 hover:text-[#168A55]">
          <Home className="w-5 h-5" />
          <span>Home</span>
        </Link>
        <Link
          to="/categories"
          className={`flex flex-col items-center text-[11px] ${
            isCategoriesActive ? 'text-[#168A55] font-bold' : 'text-slate-600 hover:text-[#168A55]'
          }`}
        >
          <Grid className="w-5 h-5" />
          <span>Categories</span>
        </Link>
        <Link to="/cart" className="flex flex-col items-center text-[11px] text-slate-600 hover:text-[#168A55] relative">
          <ShoppingCart className="w-5 h-5" />
          {cartCount > 0 && (
            <span className="absolute -top-1 right-0 bg-[#FF9F1C] text-white text-[9px] font-bold px-1 rounded-full">
              {cartCount}
            </span>
          )}
          <span>Cart</span>
        </Link>
        <Link to="/orders" className="flex flex-col items-center text-[11px] text-slate-600 hover:text-[#168A55]">
          <Package className="w-5 h-5" />
          <span>Orders</span>
        </Link>
        <Link to="/account" className="flex flex-col items-center text-[11px] text-slate-600 hover:text-[#168A55]">
          <User className="w-5 h-5" />
          <span>Account</span>
        </Link>
      </nav>
    </>
  );
};

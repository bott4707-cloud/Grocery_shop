import React, { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCircle2,
  CreditCard,
  Edit2,
  FileText,
  Heart,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  MapPin,
  Package,
  Plus,
  RotateCcw,
  Settings,
  ShoppingCart,
  Star,
  Trash2,
  Truck,
  Upload,
  User,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import type { SavedAddress } from '../../types';
import { formatDate, formatDateTime, formatINR } from '../../utils/format';

type AccountTab = 'overview' | 'profile' | 'addresses' | 'reviews' | 'returns' | 'settings';

export const AccountPage: React.FC = () => {
  const {
    currentUser,
    updateCurrentUser,
    orders,
    wishlist,
    cart,
    notifications,
    reviews,
    savedAddresses,
    addSavedAddress,
    updateSavedAddress,
    removeSavedAddress,
    setDefaultAddress,
    updateReview,
    deleteReview,
    requestOrderReturn,
    logout,
    showToast,
  } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  const queryTab = new URLSearchParams(location.search).get('tab') as AccountTab | null;
  const initialTab: AccountTab =
    queryTab && ['overview', 'profile', 'addresses', 'reviews', 'returns', 'settings'].includes(queryTab)
      ? queryTab
      : location.pathname === '/account/addresses'
      ? 'addresses'
      : location.pathname === '/account/profile'
      ? 'profile'
      : 'overview';
  const [activeTab, setActiveTab] = useState<AccountTab>(initialTab);

  React.useEffect(() => {
    if (queryTab && ['overview', 'profile', 'addresses', 'reviews', 'returns', 'settings'].includes(queryTab)) {
      setActiveTab(queryTab);
    } else if (location.pathname === '/account/addresses') {
      setActiveTab('addresses');
    } else if (location.pathname === '/account/profile') {
      setActiveTab('profile');
    }
  }, [location.pathname, queryTab]);

  // Profile Edit State
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [name, setName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [city, setCity] = useState(currentUser?.city || 'Bengaluru');
  const [avatarPreview, setAvatarPreview] = useState(currentUser?.avatar || '');

  // Address Form State
  const [editingAddrId, setEditingAddrId] = useState<string | null>(null);
  const [addrLabel, setAddrLabel] = useState('Home');
  const [recipientName, setRecipientName] = useState(currentUser?.name || '');
  const [addrPhone, setAddrPhone] = useState(currentUser?.phone || '');
  const [houseNo, setHouseNo] = useState('');
  const [street, setStreet] = useState('');
  const [landmark, setLandmark] = useState('');
  const [addrCity, setAddrCity] = useState(currentUser?.city || 'Bengaluru');
  const [addrState, setAddrState] = useState('Karnataka');
  const [pincode, setPincode] = useState('');
  const [addrInstructions, setAddrInstructions] = useState('');

  // Return Modal State
  const [returnOrderId, setReturnOrderId] = useState('');
  const [returnReason, setReturnReason] = useState('');
  const [returnModalOpen, setReturnModalOpen] = useState(false);

  // Settings Preferences State
  const [notifOrders, setNotifOrders] = useState(true);
  const [notifOffers, setNotifOffers] = useState(true);
  const [language, setLanguage] = useState('English (India)');

  const myOrders = useMemo(
    () => (currentUser ? orders.filter((o) => o.customerId === currentUser.id) : []),
    [orders, currentUser]
  );
  const myNotifs = useMemo(
    () =>
      currentUser
        ? notifications.filter((n) => !n.userId || n.userId === currentUser.id)
        : [],
    [notifications, currentUser]
  );
  const myReviews = useMemo(
    () => (currentUser ? reviews.filter((r) => r.customerId === currentUser.id) : []),
    [reviews, currentUser]
  );

  if (!currentUser) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <User className="w-12 h-12 text-[#168A55] mx-auto" />
        <h1 className="text-2xl font-display font-bold text-[#172B4D]">Sign in required</h1>
        <p className="text-sm text-[#66756D]">
          Sign in to access your personalized LocalMart customer dashboard.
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

  const activeOrders = myOrders.filter(
    (o) => !['Delivered', 'Collected', 'Cancelled'].includes(o.status)
  );
  const deliveredOrders = myOrders.filter((o) =>
    ['Delivered', 'Collected'].includes(o.status)
  );
  const returnTimelineOrders = myOrders.filter((o) =>
    o.timeline.some((t) => t.status === 'Return Requested')
  );

  const profileFieldsCompleted = [
    currentUser.name,
    currentUser.email,
    currentUser.phone,
    currentUser.city,
    savedAddresses.length > 0 ? 'yes' : '',
  ].filter(Boolean).length;
  const profilePct = Math.round((profileFieldsCompleted / 5) * 100);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.includes('@') || !phone.trim()) {
      showToast('Please enter valid name, email, and phone.', 'error');
      return;
    }
    updateCurrentUser({ name: name.trim(), email: email.trim(), phone: phone.trim(), city, avatar: avatarPreview });
    setIsEditingProfile(false);
  };

  const resetAddrForm = () => {
    setEditingAddrId(null);
    setAddrLabel('Home');
    setRecipientName(currentUser.name);
    setAddrPhone(currentUser.phone);
    setHouseNo('');
    setStreet('');
    setLandmark('');
    setAddrCity(currentUser.city || 'Bengaluru');
    setAddrState('Karnataka');
    setPincode('');
    setAddrInstructions('');
  };

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipientName.trim() || !addrPhone.trim() || !houseNo.trim() || !street.trim() || !pincode.trim()) {
      showToast('Please fill in all required address fields.', 'error');
      return;
    }
    const formatted = `${houseNo.trim()}, ${street.trim()}${
      landmark.trim() ? `, near ${landmark.trim()}` : ''
    }, ${addrCity.trim()}, ${addrState.trim()} - ${pincode.trim()}`;

    const payload: Partial<SavedAddress> = {
      label: addrLabel,
      recipientName: recipientName.trim(),
      phone: addrPhone.trim(),
      houseNo: houseNo.trim(),
      street: street.trim(),
      landmark: landmark.trim(),
      city: addrCity.trim(),
      state: addrState.trim(),
      pincode: pincode.trim(),
      deliveryInstructions: addrInstructions.trim(),
      address: formatted,
    };

    if (editingAddrId) {
      updateSavedAddress(editingAddrId, payload);
    } else {
      addSavedAddress(addrLabel, formatted, payload);
    }
    resetAddrForm();
  };

  const startEditAddress = (addr: SavedAddress) => {
    setEditingAddrId(addr.id);
    setAddrLabel(addr.label || 'Home');
    setRecipientName(addr.recipientName || currentUser.name);
    setAddrPhone(addr.phone || currentUser.phone);
    setHouseNo(addr.houseNo || '');
    setStreet(addr.street || addr.address);
    setLandmark(addr.landmark || '');
    setAddrCity(addr.city || currentUser.city || 'Bengaluru');
    setAddrState(addr.state || 'Karnataka');
    setPincode(addr.pincode || '');
    setAddrInstructions(addr.deliveryInstructions || '');
  };

  const sidebarLinks: { key: AccountTab; label: string; icon: React.ReactNode }[] = [
    { key: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { key: 'profile', label: 'Personal Info', icon: <User className="w-4 h-4" /> },
    { key: 'addresses', label: 'Address Book', icon: <MapPin className="w-4 h-4" /> },
    { key: 'reviews', label: 'My Reviews', icon: <Star className="w-4 h-4" /> },
    { key: 'returns', label: 'Returns & Refunds', icon: <RotateCcw className="w-4 h-4" /> },
    { key: 'settings', label: 'Account Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Breadcrumb & Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs text-[#66756D] mb-1">
            <Link to="/" className="hover:text-[#168A55]">Home</Link> /{' '}
            <span className="font-semibold text-[#172B4D]">My Account</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#172B4D]">
            Welcome back, {currentUser.name}
          </h1>
          <p className="text-xs text-[#66756D]">
            Isolated Customer Account ({currentUser.id}) • {currentUser.email}
          </p>
        </div>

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

      {/* Mobile Tab Strip */}
      <div className="lg:hidden flex items-center gap-2 overflow-x-auto pb-1">
        {sidebarLinks.map((item) => (
          <button
            key={item.key}
            onClick={() => setActiveTab(item.key)}
            className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
              activeTab === item.key
                ? 'bg-[#168A55] text-white border-[#168A55]'
                : 'bg-white text-[#263A32] border-[#E4EBE6]'
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 bg-white rounded-2xl border border-[#E4EBE6] p-3 space-y-1 shadow-xs sticky top-24">
          {sidebarLinks.map((item) => (
            <button
              key={item.key}
              onClick={() => setActiveTab(item.key)}
              className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer text-left ${
                activeTab === item.key
                  ? 'bg-[#168A55] text-white'
                  : 'text-[#263A32] hover:bg-[#F7F9F7]'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
          <div className="my-2 border-t border-[#E4EBE6]" />
          <Link to="/orders" className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-medium text-[#66756D] hover:bg-[#F7F9F7]">
            <Package className="w-4 h-4" /> My Orders ({myOrders.length})
          </Link>
          <Link to="/wishlist" className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-medium text-[#66756D] hover:bg-[#F7F9F7]">
            <Heart className="w-4 h-4" /> Wishlist ({wishlist.length})
          </Link>
          <Link to="/cart" className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-medium text-[#66756D] hover:bg-[#F7F9F7]">
            <ShoppingCart className="w-4 h-4" /> Shopping Cart ({cart.reduce((s, i) => s + i.quantity, 0)})
          </Link>
          <Link to="/notifications" className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-medium text-[#66756D] hover:bg-[#F7F9F7]">
            <Bell className="w-4 h-4" /> Notifications ({myNotifs.filter((n) => !n.isRead).length})
          </Link>
          <Link to="/agreements" className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-medium text-[#66756D] hover:bg-[#F7F9F7]">
            <FileText className="w-4 h-4" /> Agreements
          </Link>
          <Link to="/support" className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-medium text-[#66756D] hover:bg-[#F7F9F7]">
            <HelpCircle className="w-4 h-4" /> Help & Support
          </Link>
        </aside>

        {/* Main Content Area */}
        <div className="lg:col-span-9 space-y-6">
          {/* A. CUSTOMER OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Profile Completion + Quick KPIs */}
              <div className="bg-white rounded-2xl border border-[#E4EBE6] p-5 flex flex-wrap items-center justify-between gap-4 shadow-xs">
                <div className="flex items-center gap-3.5">
                  <div className="w-14 h-14 rounded-2xl bg-[#168A55] text-white flex items-center justify-center font-display font-bold text-xl overflow-hidden">
                    {currentUser.avatar ? (
                      <img src={currentUser.avatar} alt={currentUser.name} className="w-full h-full object-cover" />
                    ) : (
                      currentUser.name.slice(0, 2).toUpperCase()
                    )}
                  </div>
                  <div>
                    <div className="font-bold text-base text-[#172B4D]">{currentUser.name}</div>
                    <div className="text-xs text-[#66756D]">{currentUser.city} • {currentUser.phone}</div>
                  </div>
                </div>
                <div className="min-w-[200px] space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-[#66756D]">Profile Completion</span>
                    <span className="text-[#168A55]">{profilePct}%</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-[#168A55]" style={{ width: `${profilePct}%` }} />
                  </div>
                </div>
              </div>

              {/* Dynamic Customer Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl border border-[#E4EBE6] p-4">
                  <div className="text-xs text-[#66756D]">Total Orders</div>
                  <div className="text-2xl font-display font-extrabold text-[#172B4D] mt-1">{myOrders.length}</div>
                </div>
                <div className="bg-white rounded-2xl border border-[#E4EBE6] p-4">
                  <div className="text-xs text-[#66756D]">Active Orders</div>
                  <div className="text-2xl font-display font-extrabold text-[#FF9F1C] mt-1">{activeOrders.length}</div>
                </div>
                <div className="bg-white rounded-2xl border border-[#E4EBE6] p-4">
                  <div className="text-xs text-[#66756D]">Delivered Orders</div>
                  <div className="text-2xl font-display font-extrabold text-[#15803D] mt-1">{deliveredOrders.length}</div>
                </div>
                <div className="bg-white rounded-2xl border border-[#E4EBE6] p-4">
                  <div className="text-xs text-[#66756D]">Wishlist Items</div>
                  <div className="text-2xl font-display font-extrabold text-[#168A55] mt-1">{wishlist.length}</div>
                </div>
              </div>

              {/* Active Order Tracking Card */}
              {activeOrders.length > 0 && (
                <div className="bg-white rounded-2xl border border-[#E4EBE6] p-5 space-y-3 shadow-xs">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display font-bold text-sm text-[#172B4D] flex items-center gap-2">
                      <Truck className="w-4 h-4 text-[#168A55]" /> Active Order Tracking
                    </h3>
                    <Link to={`/orders/${activeOrders[0].id}/track`} className="text-xs font-semibold text-[#168A55] hover:underline">
                      Track Live →
                    </Link>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#F7F9F7] border border-[#E4EBE6] flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <span className="font-bold text-[#172B4D]">{activeOrders[0].id}</span> • {activeOrders[0].storeName}
                    </div>
                    <StatusBadge status={activeOrders[0].status} />
                  </div>
                </div>
              )}

              {/* Recent Orders & Notifications */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-white rounded-2xl border border-[#E4EBE6] p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display font-bold text-sm text-[#172B4D]">Recent Orders</h3>
                    <Link to="/orders" className="text-xs font-semibold text-[#168A55] hover:underline">View All</Link>
                  </div>
                  {myOrders.length === 0 ? (
                    <p className="text-xs text-[#66756D]">No orders placed yet with this account.</p>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs">
                      {myOrders.slice(0, 3).map((o) => (
                        <div key={o.id} className="py-2.5 flex items-center justify-between gap-2">
                          <div>
                            <div className="font-bold text-[#172B4D]">{o.id}</div>
                            <div className="text-[#66756D]">{o.storeName}</div>
                          </div>
                          <div className="text-right">
                            <div className="font-bold">{formatINR(o.total)}</div>
                            <StatusBadge status={o.status} />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-2xl border border-[#E4EBE6] p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display font-bold text-sm text-[#172B4D]">Recent Notifications</h3>
                    <Link to="/notifications" className="text-xs font-semibold text-[#168A55] hover:underline">Open Centre</Link>
                  </div>
                  {myNotifs.length === 0 ? (
                    <p className="text-xs text-[#66756D]">No notifications for this account.</p>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs">
                      {myNotifs.slice(0, 3).map((n) => (
                        <div key={n.id} className="py-2.5">
                          <div className="font-bold text-[#172B4D]">{n.title}</div>
                          <div className="text-[#66756D] line-clamp-1">{n.message}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* B. PERSONAL INFORMATION */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-[#E4EBE6] p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-bold text-lg text-[#172B4D]">Personal Information</h2>
                  {!isEditingProfile && (
                    <button
                      onClick={() => setIsEditingProfile(true)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-[#E4EBE6] text-xs font-semibold text-[#168A55] cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" /> Edit Profile
                    </button>
                  )}
                </div>

                <form onSubmit={handleSaveProfile} className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-[#168A55] text-white flex items-center justify-center font-bold text-xl overflow-hidden">
                      {avatarPreview ? (
                        <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
                      ) : (
                        currentUser.name.slice(0, 2).toUpperCase()
                      )}
                    </div>
                    {isEditingProfile && (
                      <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E4EBE6] text-xs font-semibold cursor-pointer">
                        <Upload className="w-3.5 h-3.5 text-[#168A55]" /> Change Photo
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) setAvatarPreview(URL.createObjectURL(f));
                          }}
                        />
                      </label>
                    )}
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#66756D] mb-1">Full Name</label>
                      <input
                        type="text"
                        disabled={!isEditingProfile}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full border border-[#E4EBE6] disabled:bg-[#F7F9F7] rounded-xl px-3.5 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#66756D] mb-1">Email (Demo)</label>
                      <input
                        type="email"
                        disabled={!isEditingProfile}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full border border-[#E4EBE6] disabled:bg-[#F7F9F7] rounded-xl px-3.5 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#66756D] mb-1">Phone</label>
                      <input
                        type="text"
                        disabled={!isEditingProfile}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full border border-[#E4EBE6] disabled:bg-[#F7F9F7] rounded-xl px-3.5 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#66756D] mb-1">City</label>
                      <input
                        type="text"
                        disabled={!isEditingProfile}
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full border border-[#E4EBE6] disabled:bg-[#F7F9F7] rounded-xl px-3.5 py-2 text-sm"
                      />
                    </div>
                  </div>

                  {isEditingProfile && (
                    <div className="flex gap-2">
                      <button type="submit" className="px-5 py-2 rounded-xl bg-[#168A55] text-white text-xs font-semibold cursor-pointer">
                        Save Changes
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setName(currentUser.name);
                          setEmail(currentUser.email);
                          setPhone(currentUser.phone);
                          setIsEditingProfile(false);
                        }}
                        className="px-4 py-2 rounded-xl border border-[#E4EBE6] text-xs font-semibold cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </form>
              </div>

              {/* Payment History */}
              <div className="bg-white rounded-2xl border border-[#E4EBE6] p-6 space-y-3">
                <h3 className="font-display font-bold text-base text-[#172B4D] flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-[#168A55]" /> Payment History (Demo)
                </h3>
                {myOrders.length === 0 ? (
                  <p className="text-xs text-[#66756D]">No transactions for this account yet.</p>
                ) : (
                  <div className="divide-y divide-slate-100 text-xs">
                    {myOrders.map((o) => (
                      <div key={o.id} className="py-2.5 flex justify-between">
                        <span>
                          <strong>{o.id}</strong> • {o.paymentMethod} ({formatDateTime(o.createdAt)})
                        </span>
                        <span className="font-bold text-[#168A55]">{formatINR(o.total)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* G. ADDRESS BOOK */}
          {activeTab === 'addresses' && (
            <div className="grid md:grid-cols-12 gap-6">
              <form
                onSubmit={handleSaveAddress}
                className="md:col-span-6 bg-white rounded-2xl border border-[#E4EBE6] p-5 space-y-3 h-fit"
              >
                <h2 className="font-display font-bold text-base text-[#172B4D] flex items-center gap-2">
                  <Plus className="w-4 h-4 text-[#168A55]" />
                  {editingAddrId ? 'Edit Saved Address' : 'Add New Address'}
                </h2>
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    required
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="Recipient Name *"
                    className="border border-[#E4EBE6] rounded-xl px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    required
                    value={addrPhone}
                    onChange={(e) => setAddrPhone(e.target.value)}
                    placeholder="Phone Number *"
                    className="border border-[#E4EBE6] rounded-xl px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    required
                    value={houseNo}
                    onChange={(e) => setHouseNo(e.target.value)}
                    placeholder="House / Flat No *"
                    className="border border-[#E4EBE6] rounded-xl px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    required
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    placeholder="Street / Area *"
                    className="border border-[#E4EBE6] rounded-xl px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    placeholder="Landmark"
                    className="border border-[#E4EBE6] rounded-xl px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    required
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="PIN Code *"
                    className="border border-[#E4EBE6] rounded-xl px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    value={addrCity}
                    onChange={(e) => setAddrCity(e.target.value)}
                    placeholder="City"
                    className="border border-[#E4EBE6] rounded-xl px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    value={addrState}
                    onChange={(e) => setAddrState(e.target.value)}
                    placeholder="State"
                    className="border border-[#E4EBE6] rounded-xl px-3 py-2 text-xs"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <select
                    value={addrLabel}
                    onChange={(e) => setAddrLabel(e.target.value)}
                    className="border border-[#E4EBE6] rounded-xl px-3 py-2 text-xs"
                  >
                    <option>Home</option>
                    <option>Office</option>
                    <option>Other</option>
                  </select>
                  <input
                    type="text"
                    value={addrInstructions}
                    onChange={(e) => setAddrInstructions(e.target.value)}
                    placeholder="Delivery instructions"
                    className="border border-[#E4EBE6] rounded-xl px-3 py-2 text-xs"
                  />
                </div>
                <div className="flex gap-2">
                  <button type="submit" className="flex-1 py-2.5 rounded-xl bg-[#168A55] text-white text-xs font-semibold cursor-pointer">
                    {editingAddrId ? 'Update Address' : 'Save Address'}
                  </button>
                  {editingAddrId && (
                    <button type="button" onClick={resetAddrForm} className="px-4 py-2 rounded-xl border border-[#E4EBE6] text-xs font-semibold cursor-pointer">
                      Cancel
                    </button>
                  )}
                </div>
              </form>

              <div className="md:col-span-6 space-y-3">
                <h2 className="font-display font-bold text-base text-[#172B4D]">
                  Saved Addresses ({savedAddresses.length})
                </h2>
                {savedAddresses.map((addr) => (
                  <div key={addr.id} className="bg-white rounded-2xl border border-[#E4EBE6] p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-[#172B4D] flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#168A55]" /> {addr.label}
                        {addr.isDefault && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-[#15803D] text-[10px]">
                            Default
                          </span>
                        )}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button onClick={() => startEditAddress(addr)} className="p-1 text-[#168A55] cursor-pointer" title="Edit">
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => removeSavedAddress(addr.id)} className="p-1 text-slate-400 hover:text-[#DC2626] cursor-pointer" title="Delete">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-[#66756D]">{addr.address}</p>
                    {!addr.isDefault && (
                      <button onClick={() => setDefaultAddress(addr.id)} className="text-[11px] font-semibold text-[#168A55] hover:underline cursor-pointer">
                        Set as Default
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* H. MY REVIEWS */}
          {activeTab === 'reviews' && (
            <div className="bg-white rounded-2xl border border-[#E4EBE6] p-6 space-y-4">
              <h2 className="font-display font-bold text-lg text-[#172B4D]">
                My Reviews ({myReviews.length})
              </h2>
              {myReviews.length === 0 ? (
                <p className="text-xs text-[#66756D]">You have not submitted any reviews from this account yet.</p>
              ) : (
                <div className="space-y-3">
                  {myReviews.map((rev) => (
                    <div key={rev.id} className="p-4 rounded-xl bg-[#F7F9F7] border border-[#E4EBE6] space-y-1.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#172B4D]">{rev.title} ({rev.rating} ★)</span>
                        <span className="text-[#66756D]">{formatDate(rev.createdAt)}</span>
                      </div>
                      <div className="text-[#168A55] font-semibold">{rev.productName}</div>
                      <p className="text-[#263A32]">{rev.comment}</p>
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[#15803D] font-semibold inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Verified Purchase
                        </span>
                        <div className="flex gap-2">
                          <button
                            onClick={() => updateReview(rev.id, { rating: rev.rating === 5 ? 4 : 5 })}
                            className="text-[#168A55] font-semibold cursor-pointer"
                          >
                            Toggle 4/5★
                          </button>
                          <button
                            onClick={() => deleteReview(rev.id)}
                            className="text-[#DC2626] font-semibold cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* J. RETURNS & REFUNDS */}
          {activeTab === 'returns' && (
            <div className="bg-white rounded-2xl border border-[#E4EBE6] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display font-bold text-lg text-[#172B4D]">
                  Returns & Refunds ({returnTimelineOrders.length})
                </h2>
                {deliveredOrders.length > 0 && (
                  <button
                    onClick={() => {
                      setReturnOrderId(deliveredOrders[0].id);
                      setReturnModalOpen(true);
                    }}
                    className="px-4 py-2 rounded-xl bg-[#168A55] text-white text-xs font-semibold cursor-pointer"
                  >
                    + Request Return (Demo)
                  </button>
                )}
              </div>
              {returnTimelineOrders.length === 0 ? (
                <p className="text-xs text-[#66756D]">
                  No active return or refund requests for your account.
                </p>
              ) : (
                <div className="space-y-3">
                  {returnTimelineOrders.map((o) => (
                    <div key={o.id} className="p-4 rounded-xl bg-[#F7F9F7] border border-[#E4EBE6] text-xs flex justify-between items-center">
                      <div>
                        <div className="font-bold text-[#172B4D]">{o.id} • {o.storeName}</div>
                        <div className="text-[#66756D]">Refund Amount: {formatINR(o.total)}</div>
                      </div>
                      <StatusBadge status="Pending" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* L. ACCOUNT SETTINGS */}
          {activeTab === 'settings' && (
            <div className="bg-white rounded-2xl border border-[#E4EBE6] p-6 space-y-5">
              <h2 className="font-display font-bold text-lg text-[#172B4D]">Account Settings</h2>
              <div className="space-y-3 text-xs">
                <label className="flex items-center justify-between p-3 rounded-xl bg-[#F7F9F7] border border-[#E4EBE6] cursor-pointer">
                  <span className="font-semibold text-[#172B4D]">Order & Delivery Notifications</span>
                  <input type="checkbox" checked={notifOrders} onChange={(e) => setNotifOrders(e.target.checked)} className="accent-[#168A55]" />
                </label>
                <label className="flex items-center justify-between p-3 rounded-xl bg-[#F7F9F7] border border-[#E4EBE6] cursor-pointer">
                  <span className="font-semibold text-[#172B4D]">Local Offers & Discounts</span>
                  <input type="checkbox" checked={notifOffers} onChange={(e) => setNotifOffers(e.target.checked)} className="accent-[#168A55]" />
                </label>
                <div className="p-3 rounded-xl bg-[#F7F9F7] border border-[#E4EBE6] flex items-center justify-between">
                  <span className="font-semibold text-[#172B4D]">Display Language</span>
                  <select value={language} onChange={(e) => setLanguage(e.target.value)} className="border border-[#E4EBE6] bg-white rounded-lg px-2.5 py-1 text-xs">
                    <option>English (India)</option>
                    <option>हिन्दी (Demo)</option>
                  </select>
                </div>
              </div>
              <button
                onClick={() => showToast('Account preferences saved (Demo)')}
                className="px-5 py-2.5 rounded-xl bg-[#168A55] text-white text-xs font-semibold cursor-pointer"
              >
                Save Preferences
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Submit Return Modal */}
      <Modal open={returnModalOpen} onClose={() => setReturnModalOpen(false)} title="Submit Demo Return Request">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!returnOrderId || !returnReason.trim()) return;
            requestOrderReturn(returnOrderId, returnReason.trim());
            setReturnReason('');
            setReturnModalOpen(false);
          }}
          className="space-y-4"
        >
          <select value={returnOrderId} onChange={(e) => setReturnOrderId(e.target.value)} className="w-full border border-[#E4EBE6] rounded-xl px-3 py-2 text-xs">
            {deliveredOrders.map((o) => (
              <option key={o.id} value={o.id}>{o.id} — {formatINR(o.total)}</option>
            ))}
          </select>
          <textarea
            rows={3}
            required
            value={returnReason}
            onChange={(e) => setReturnReason(e.target.value)}
            placeholder="Reason for return..."
            className="w-full border border-[#E4EBE6] rounded-xl px-3 py-2 text-xs"
          />
          <button type="submit" className="w-full py-2.5 rounded-xl bg-[#168A55] text-white text-xs font-semibold cursor-pointer">
            Submit Return Request
          </button>
        </form>
      </Modal>
    </div>
  );
};

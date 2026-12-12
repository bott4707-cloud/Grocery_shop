import React, { createContext, useContext, useEffect, useState } from 'react';
import type {
  AgreementAcceptance,
  AgreementDocument,
  AuthUser,
  CartItem,
  Category,
  Coupon,
  Customer,
  DeliveryPartner,
  DeliverySpeed,
  FoodCartItem,
  FoodMenuItem,
  FulfilmentType,
  MarketplaceSettings,
  NotificationItem,
  Order,
  OrderStatus,
  Product,
  ProductReport,
  Restaurant,
  Review,
  SellerApplication,
  Store,
  SupportTicket,
  UserRole,
} from '../types';
import { INITIAL_CATEGORIES } from '../data/categories';
import { INITIAL_STORES } from '../data/stores';
import { INITIAL_PRODUCTS } from '../data/products';
import { INITIAL_CUSTOMERS } from '../data/customers';
import { INITIAL_ORDERS } from '../data/orders';
import { INITIAL_APPLICATIONS, INITIAL_REPORTS, INITIAL_REVIEWS } from '../data/reviews';
import { INITIAL_MENU_ITEMS, INITIAL_RESTAURANTS } from '../data/mockRestaurants';
import { INITIAL_ACCEPTANCES, INITIAL_AGREEMENTS } from '../data/mockAgreements';
import { INITIAL_COUPONS, INITIAL_NOTIFICATIONS, INITIAL_TICKETS } from '../data/mockSupport';
import { generatePickupCode } from '../utils/format';

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

const DEFAULT_SETTINGS: MarketplaceSettings = {
  siteName: 'LocalMart',
  tagline: 'Shop Local • Grow Local',
  supportEmail: 'support@localmart.in',
  supportPhone: '+91 80 4567 8900',
  commissionRate: 6,
  defaultDeliveryFee: 39,
  freeDeliveryThreshold: 499,
  enablePickup: true,
  enableSellerRegistration: true,
  maintenanceMode: false,
};

const STORAGE_PREFIX = 'lm_v1_';

function loadState<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function saveState<T>(key: string, value: T): void {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
  } catch {
    // Ignore quota errors in demo mode
  }
}

interface AppContextValue {
  currentUser: AuthUser | null;
  selectedCity: string;
  setSelectedCity: (city: string) => void;
  products: Product[];
  stores: Store[];
  categories: Category[];
  customers: Customer[];
  orders: Order[];
  reviews: Review[];
  reports: ProductReport[];
  applications: SellerApplication[];
  cart: CartItem[];
  wishlist: string[];
  settings: MarketplaceSettings;
  toasts: ToastMessage[];
  showToast: (message: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;

  // Auth
  login: (email: string, password: string, role?: UserRole) => { ok: boolean; error?: string };
  quickDemoLogin: (role: UserRole, storeId?: string) => void;
  registerCustomer: (data: { name: string; email: string; phone: string; city: string; address: string }) => void;
  logout: () => void;
  updateCurrentUser: (updates: Partial<AuthUser>) => void;

  // Cart & Wishlist
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;

  // Orders & Checkout
  placeMultiStoreOrder: (params: {
    fulfilmentByStore: Record<string, FulfilmentType>;
    deliverySpeedByStore?: Record<string, DeliverySpeed>;
    deliveryInstructions?: string;
    shippingAddress: string;
    paymentMethod: string;
  }) => Order[];
  updateOrderStatus: (orderId: string, nextStatus: OrderStatus, note?: string) => void;
  verifyPickupOrder: (orderId: string, enteredCode: string) => boolean;
  verifyDeliveryOtp: (orderId: string, enteredOtp: string) => boolean;

  // Products
  addProduct: (product: Omit<Product, 'id' | 'createdAt' | 'rating' | 'reviewCount' | 'status'>) => Product;
  updateProduct: (productId: string, updates: Partial<Product>) => void;
  deleteProduct: (productId: string) => void;

  // Seller & Stores
  registerSellerApplication: (data: Omit<SellerApplication, 'id' | 'status' | 'submittedAt'>) => SellerApplication;
  approveSellerApplication: (appId: string) => void;
  rejectSellerApplication: (appId: string) => void;
  toggleStoreVerification: (storeId: string) => void;
  updateStoreStatus: (storeId: string, status: Store['status']) => void;
  updateStoreProfile: (storeId: string, updates: Partial<Store>) => void;

  // Admin & Reviews
  toggleCustomerStatus: (customerId: string) => void;
  addCategory: (cat: Omit<Category, 'id' | 'productCount'>) => void;
  toggleCategoryStatus: (categoryId: string) => void;
  resolveReport: (reportId: string, action: 'Resolved' | 'Dismissed' | 'SuspendProduct') => void;
  addReview: (review: Omit<Review, 'id' | 'createdAt' | 'helpfulCount'>) => void;
  updateSettings: (updates: Partial<MarketplaceSettings>) => void;
  resetDemoData: () => void;

  // Multi-Service Extensions (Food, Notifications, Agreements, Support, Coupons, Tracking)
  restaurants: Restaurant[];
  menuItems: FoodMenuItem[];
  foodCart: FoodCartItem[];
  addToFoodCart: (item: FoodMenuItem, restaurantName: string, customization?: string, instructions?: string) => void;
  updateFoodCartQty: (itemId: string, quantity: number) => void;
  removeFromFoodCart: (itemId: string) => void;
  clearFoodCart: () => void;
  placeFoodOrder: (params: { shippingAddress: string; paymentMethod: string; deliveryInstructions?: string }) => Order | null;
  addMenuItem: (item: Omit<FoodMenuItem, 'id'>) => void;
  updateMenuItem: (id: string, updates: Partial<FoodMenuItem>) => void;
  deleteMenuItem: (id: string) => void;
  toggleMenuAvailability: (id: string) => void;

  notifications: NotificationItem[];
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  clearNotifications: () => void;
  pushNotification: (title: string, message: string, orderId?: string) => void;

  agreements: AgreementDocument[];
  acceptances: AgreementAcceptance[];
  acceptAgreement: (agreementId: string, typedName: string) => AgreementAcceptance | null;

  tickets: SupportTicket[];
  createTicket: (data: { category: SupportTicket['category']; orderId?: string; subject: string; message: string }) => SupportTicket;
  replyTicket: (ticketId: string, text: string, sender?: 'user' | 'support') => void;
  updateTicketStatus: (ticketId: string, status: SupportTicket['status']) => void;

  coupons: Coupon[];
  appliedCoupon: Coupon | null;
  applyCoupon: (code: string) => { ok: boolean; message: string };
  clearCoupon: () => void;
  addCoupon: (coupon: Coupon) => void;

  recentlyViewed: string[];
  trackProductView: (productId: string) => void;
  recentSearches: string[];
  addRecentSearch: (q: string) => void;

  deliveryAvailable: boolean;
  setDeliveryAvailable: (val: boolean) => void;
  advanceShipmentStage: (orderId: string) => void;
  markDeliveryFailed: (orderId: string, reason: string, rescheduledSlot?: string) => void;
  cancelOrder: (orderId: string) => void;
  requestOrderReturn: (orderId: string, reason: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() =>
    loadState<AuthUser | null>('auth_user', {
      id: 'cust-1',
      name: 'Aarav Mehta',
      email: 'aarav.mehta@example.in',
      phone: '+91 98201 55443',
      role: 'customer',
      city: 'Bengaluru',
      address: 'Flat 402, Palm Grove Apartments, Indiranagar, Bengaluru 560038',
    })
  );
  const [selectedCity, setSelectedCity] = useState<string>(() => loadState('city', 'All Cities'));
  const [products, setProducts] = useState<Product[]>(() => loadState('products', INITIAL_PRODUCTS));
  const [stores, setStores] = useState<Store[]>(() => loadState('stores', INITIAL_STORES));
  const [categories, setCategories] = useState<Category[]>(() => loadState('categories', INITIAL_CATEGORIES));
  const [customers, setCustomers] = useState<Customer[]>(() => loadState('customers', INITIAL_CUSTOMERS));
  const [orders, setOrders] = useState<Order[]>(() => loadState('orders', INITIAL_ORDERS));
  const [reviews, setReviews] = useState<Review[]>(() => loadState('reviews', INITIAL_REVIEWS));
  const [reports, setReports] = useState<ProductReport[]>(() => loadState('reports', INITIAL_REPORTS));
  const [applications, setApplications] = useState<SellerApplication[]>(() =>
    loadState('applications', INITIAL_APPLICATIONS)
  );
  const [cart, setCart] = useState<CartItem[]>(() => loadState('cart', []));
  const [wishlist, setWishlist] = useState<string[]>(() => loadState('wishlist', ['prod-1', 'prod-5', 'prod-10']));
  const [settings, setSettings] = useState<MarketplaceSettings>(() => loadState('settings', DEFAULT_SETTINGS));
  const [restaurants] = useState<Restaurant[]>(() => loadState('restaurants', INITIAL_RESTAURANTS));
  const [menuItems, setMenuItems] = useState<FoodMenuItem[]>(() => loadState('menu_items', INITIAL_MENU_ITEMS));
  const [foodCart, setFoodCart] = useState<FoodCartItem[]>(() => loadState('food_cart', []));
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    loadState('notifications', INITIAL_NOTIFICATIONS)
  );
  const [agreements] = useState<AgreementDocument[]>(() => loadState('agreements', INITIAL_AGREEMENTS));
  const [acceptances, setAcceptances] = useState<AgreementAcceptance[]>(() =>
    loadState('acceptances', INITIAL_ACCEPTANCES)
  );
  const [tickets, setTickets] = useState<SupportTicket[]>(() => loadState('tickets', INITIAL_TICKETS));
  const [coupons, setCoupons] = useState<Coupon[]>(() => loadState('coupons', INITIAL_COUPONS));
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>(() =>
    loadState('recently_viewed', ['prod-1', 'prod-5', 'prod-10', 'prod-27'])
  );
  const [recentSearches, setRecentSearches] = useState<string[]>(() =>
    loadState('recent_searches', ['Organic Oil', 'Headphones', 'Biryani'])
  );
  const [deliveryAvailable, setDeliveryAvailable] = useState<boolean>(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => saveState('auth_user', currentUser), [currentUser]);
  useEffect(() => saveState('city', selectedCity), [selectedCity]);
  useEffect(() => saveState('products', products), [products]);
  useEffect(() => saveState('stores', stores), [stores]);
  useEffect(() => saveState('categories', categories), [categories]);
  useEffect(() => saveState('customers', customers), [customers]);
  useEffect(() => saveState('orders', orders), [orders]);
  useEffect(() => saveState('reviews', reviews), [reviews]);
  useEffect(() => saveState('reports', reports), [reports]);
  useEffect(() => saveState('applications', applications), [applications]);
  useEffect(() => saveState('cart', cart), [cart]);
  useEffect(() => saveState('wishlist', wishlist), [wishlist]);
  useEffect(() => saveState('settings', settings), [settings]);
  useEffect(() => saveState('menu_items', menuItems), [menuItems]);
  useEffect(() => saveState('food_cart', foodCart), [foodCart]);
  useEffect(() => saveState('notifications', notifications), [notifications]);
  useEffect(() => saveState('acceptances', acceptances), [acceptances]);
  useEffect(() => saveState('tickets', tickets), [tickets]);
  useEffect(() => saveState('coupons', coupons), [coupons]);
  useEffect(() => saveState('recently_viewed', recentlyViewed), [recentlyViewed]);
  useEffect(() => saveState('recent_searches', recentSearches), [recentSearches]);

  const showToast = (message: string, type: ToastMessage['type'] = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [
      ...prev.filter((t) => !(t.message === message && t.type === type)),
      { id, message, type },
    ]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const quickDemoLogin = (role: UserRole, storeId = 'store-1') => {
    if (role === 'customer') {
      const cust = customers[0];
      setCurrentUser({
        id: cust.id,
        name: cust.name,
        email: cust.email,
        phone: cust.phone,
        role: 'customer',
        city: cust.city,
        address: cust.address,
      });
      showToast(`Signed in as Customer (${cust.name})`, 'success');
    } else if (role === 'seller') {
      const store = stores.find((s) => s.id === storeId) || stores[0];
      setCurrentUser({
        id: `seller-${store.id}`,
        name: store.ownerName,
        email: store.email,
        phone: store.phone,
        role: 'seller',
        city: store.city,
        address: store.address,
        storeId: store.id,
      });
      showToast(`Signed in as Seller (${store.name})`, 'success');
    } else if (role === 'restaurant') {
      const rest = restaurants[0];
      setCurrentUser({
        id: `rest-owner-${rest.id}`,
        name: `${rest.name} Partner`,
        email: 'partner@spicekitchen.in',
        phone: rest.phone,
        role: 'restaurant',
        city: rest.city,
        address: rest.address,
        restaurantId: rest.id,
      });
      showToast(`Signed in as Restaurant Partner (${rest.name})`, 'success');
    } else if (role === 'delivery') {
      setCurrentUser({
        id: 'del-partner-1',
        name: 'Ramesh Gowda (Delivery Partner)',
        email: 'ramesh.rider@localmart.in',
        phone: '+91 98455 77102',
        role: 'delivery',
        city: 'Bengaluru',
        deliveryPartnerId: 'dp-1',
      });
      showToast('Signed in as Delivery Partner (Ramesh Gowda)', 'success');
    } else {
      setCurrentUser({
        id: 'admin-1',
        name: 'Meera Krishnan (Admin)',
        email: 'admin@localmart.in',
        phone: '+91 80 4567 8900',
        role: 'admin',
        city: 'Bengaluru',
      });
      showToast('Signed in as Marketplace Admin', 'success');
    }
  };

  const login = (email: string, password: string, role: UserRole = 'customer') => {
    if (!email.trim() || !password.trim()) {
      return { ok: false, error: 'Please enter both email and password.' };
    }
    if (role === 'admin') {
      quickDemoLogin('admin');
      return { ok: true };
    }
    if (role === 'restaurant') {
      quickDemoLogin('restaurant');
      return { ok: true };
    }
    if (role === 'delivery') {
      quickDemoLogin('delivery');
      return { ok: true };
    }
    if (role === 'seller') {
      const matchedStore = stores.find((s) => s.email.toLowerCase() === email.toLowerCase()) || stores[0];
      quickDemoLogin('seller', matchedStore.id);
      return { ok: true };
    }
    const matchedCust = customers.find((c) => c.email.toLowerCase() === email.toLowerCase());
    if (matchedCust) {
      setCurrentUser({
        id: matchedCust.id,
        name: matchedCust.name,
        email: matchedCust.email,
        phone: matchedCust.phone,
        role: 'customer',
        city: matchedCust.city,
        address: matchedCust.address,
      });
      showToast(`Welcome back, ${matchedCust.name}!`);
      return { ok: true };
    }
    // Allow any demo email login as customer
    const nameFromEmail = email.split('@')[0].replace(/[._]/g, ' ');
    const formattedName = nameFromEmail.charAt(0).toUpperCase() + nameFromEmail.slice(1);
    setCurrentUser({
      id: 'cust-1',
      name: formattedName || 'Demo Customer',
      email,
      phone: '+91 98201 00000',
      role: 'customer',
      city: 'Bengaluru',
      address: 'Indiranagar, Bengaluru 560038',
    });
    showToast(`Signed in as ${formattedName} (Demo)`);
    return { ok: true };
  };

  const registerCustomer = (data: {
    name: string;
    email: string;
    phone: string;
    city: string;
    address: string;
  }) => {
    const newCustomer: Customer = {
      id: `cust-${Date.now()}`,
      name: data.name,
      email: data.email,
      phone: data.phone,
      city: data.city,
      address: data.address,
      ordersCount: 0,
      totalSpent: 0,
      joinedDate: new Date().toISOString().slice(0, 10),
      status: 'Active',
      avatar: data.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2),
    };
    setCustomers((prev) => [newCustomer, ...prev]);
    setCurrentUser({
      id: newCustomer.id,
      name: newCustomer.name,
      email: newCustomer.email,
      phone: newCustomer.phone,
      role: 'customer',
      city: newCustomer.city,
      address: newCustomer.address,
    });
    showToast('Account created! Welcome to LocalMart.');
  };

  const logout = () => {
    setCurrentUser(null);
    showToast('Signed out of LocalMart', 'info');
  };

  const updateCurrentUser = (updates: Partial<AuthUser>) => {
    setCurrentUser((prev) => (prev ? { ...prev, ...updates } : prev));
    showToast('Profile updated successfully');
  };

  const addToCart = (product: Product, quantity = 1) => {
    if (product.stock <= 0 || product.status !== 'Active') {
      showToast('This product is currently unavailable', 'warning');
      return;
    }
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        const nextQty = Math.min(product.stock, existing.quantity + quantity);
        return prev.map((i) => (i.product.id === product.id ? { ...i, quantity: nextQty } : i));
      }
      return [...prev, { product, quantity: Math.min(product.stock, quantity) }];
    });
    showToast(`Added "${product.name}" to cart`);
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
    showToast('Removed item from cart', 'info');
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.product.id === productId
          ? { ...i, quantity: Math.min(i.product.stock || 99, quantity) }
          : i
      )
    );
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (productId: string) => {
    const exists = wishlist.includes(productId);
    setWishlist((prev) =>
      exists ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
    showToast(exists ? 'Removed from wishlist' : 'Saved to wishlist', exists ? 'info' : 'success');
  };

  const placeMultiStoreOrder = ({
    fulfilmentByStore,
    deliverySpeedByStore = {},
    deliveryInstructions = 'Hand it to me',
    shippingAddress,
    paymentMethod,
  }: {
    fulfilmentByStore: Record<string, FulfilmentType>;
    deliverySpeedByStore?: Record<string, DeliverySpeed>;
    deliveryInstructions?: string;
    shippingAddress: string;
    paymentMethod: string;
  }): Order[] => {
    const grouped = new Map<string, CartItem[]>();
    cart.forEach((item) => {
      const sid = item.product.storeId;
      const list = grouped.get(sid) || [];
      list.push(item);
      grouped.set(sid, list);
    });

    const DEMO_RIDERS: DeliveryPartner[] = [
      { name: 'Ramesh Gowda', phone: '+91 98455 77102', vehicle: 'Ather 450X EV • KA-03-EV-4821', rating: 4.9, etaMinutes: 16, distanceKm: 1.8 },
      { name: 'Arjun Nair', phone: '+91 98204 66192', vehicle: 'Ola S1 Pro • MH-02-EV-9021', rating: 4.8, etaMinutes: 22, distanceKm: 2.5 },
      { name: 'Deepak Sharma', phone: '+91 98118 33409', vehicle: 'TVS iQube EV • DL-3C-EV-5120', rating: 4.9, etaMinutes: 19, distanceKm: 2.1 },
    ];

    const now = new Date().toISOString();
    const createdOrders: Order[] = [];

    grouped.forEach((items, storeId) => {
      const store = stores.find((s) => s.id === storeId);
      const fulfilmentType: FulfilmentType = fulfilmentByStore[storeId] || 'delivery';
      const deliverySpeed: DeliverySpeed = deliverySpeedByStore[storeId] || 'express';
      const subtotal = items.reduce((sum, i) => sum + i.product.sellingPrice * i.quantity, 0);
      const baseDeliveryFee =
        fulfilmentType === 'pickup'
          ? 0
          : store && subtotal >= store.freeDeliveryAbove
            ? 0
            : store?.deliveryFee ?? settings.defaultDeliveryFee;
      const expressSurcharge =
        fulfilmentType === 'delivery' && deliverySpeed === 'express' ? 25 : 0;
      const deliveryFee = baseDeliveryFee + expressSurcharge;
      const pickupCode = fulfilmentType === 'pickup' ? generatePickupCode() : undefined;
      const deliveryOtp =
        fulfilmentType === 'delivery'
          ? String(Math.floor(1000 + Math.random() * 9000))
          : undefined;
      const rider =
        fulfilmentType === 'delivery'
          ? DEMO_RIDERS[Math.floor(Math.random() * DEMO_RIDERS.length)]
          : undefined;

      const deliverySlot =
        deliverySpeed === 'express'
          ? '15–20 mins Express (Blinkit-style)'
          : deliverySpeed === 'same_day'
            ? 'Same-Day Slot (4:00 PM – 6:00 PM)'
            : 'Standard Next-Day Delivery';

      const order: Order = {
        id: `ORD-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        customerId: currentUser?.id || 'cust-1',
        customerName: currentUser?.name || 'Guest Customer',
        customerPhone: currentUser?.phone || '+91 98201 00000',
        storeId,
        storeName: store?.name || items[0].product.storeName,
        items: items.map((i) => ({
          productId: i.product.id,
          productName: i.product.name,
          productImage: i.product.images[0],
          price: i.product.sellingPrice,
          quantity: i.quantity,
          sku: i.product.sku,
        })),
        subtotal,
        deliveryFee,
        total: subtotal + deliveryFee,
        fulfilmentType,
        deliverySpeed: fulfilmentType === 'delivery' ? deliverySpeed : undefined,
        deliverySlot: fulfilmentType === 'delivery' ? deliverySlot : undefined,
        deliveryInstructions: fulfilmentType === 'delivery' ? deliveryInstructions : undefined,
        deliveryOtp,
        deliveryPartner: rider,
        status: 'Pending',
        pickupCode,
        pickupVerified: false,
        shippingAddress: fulfilmentType === 'delivery' ? shippingAddress : undefined,
        paymentMethod: `${paymentMethod} (Demo)`,
        createdAt: now,
        estimatedTime:
          fulfilmentType === 'pickup'
            ? `Estimated ready in ${store?.pickupTime || '30 mins'}`
            : deliverySlot,
        timeline: [
          {
            status: 'Pending',
            timestamp: now,
            note:
              fulfilmentType === 'pickup'
                ? 'Store pickup order placed. Awaiting shop confirmation.'
                : `${deliverySlot} order placed. Rider ${rider?.name} on standby.`,
          },
        ],
      };

      createdOrders.push(order);
    });

    // Update stock & orders
    setOrders((prev) => [...createdOrders, ...prev]);
    setProducts((prev) =>
      prev.map((p) => {
        const bought = cart.find((c) => c.product.id === p.id);
        if (!bought) return p;
        const nextStock = Math.max(0, p.stock - bought.quantity);
        return {
          ...p,
          stock: nextStock,
          status: nextStock === 0 ? 'Out of Stock' : p.status,
        };
      })
    );
    clearCart();
    showToast(`Placed ${createdOrders.length} local shop order(s) successfully!`);
    return createdOrders;
  };

  const updateOrderStatus = (orderId: string, nextStatus: OrderStatus, note?: string) => {
    const now = new Date().toISOString();
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        return {
          ...o,
          status: nextStatus,
          pickupVerified: nextStatus === 'Collected' ? true : o.pickupVerified,
          timeline: [
            ...o.timeline,
            {
              status: nextStatus,
              timestamp: now,
              note: note || `Order status updated to ${nextStatus}`,
            },
          ],
        };
      })
    );
    showToast(`Order ${orderId} marked as ${nextStatus}`);
  };

  const verifyPickupOrder = (orderId: string, enteredCode: string): boolean => {
    const target = orders.find((o) => o.id === orderId);
    if (!target || !target.pickupCode) return false;
    if (target.pickupCode.trim().toUpperCase() !== enteredCode.trim().toUpperCase()) {
      showToast('Invalid pickup code. Please check with the customer.', 'error');
      return false;
    }
    updateOrderStatus(
      orderId,
      'Collected',
      `Pickup code ${target.pickupCode} verified at store counter. Order collected.`
    );
    return true;
  };

  const verifyDeliveryOtp = (orderId: string, enteredOtp: string): boolean => {
    const target = orders.find((o) => o.id === orderId);
    if (!target) return false;
    if (target.deliveryOtp && target.deliveryOtp.trim() !== enteredOtp.trim()) {
      showToast('Invalid delivery OTP. Please confirm the 4-digit OTP with the customer.', 'error');
      return false;
    }
    updateOrderStatus(
      orderId,
      'Delivered',
      `Customer doorstep OTP ${target.deliveryOtp || ''} verified by rider. Package delivered.`
    );
    return true;
  };

  const addProduct = (
    productData: Omit<Product, 'id' | 'createdAt' | 'rating' | 'reviewCount' | 'status'>
  ): Product => {
    const newProduct: Product = {
      ...productData,
      id: `prod-${Date.now()}`,
      rating: 5.0,
      reviewCount: 0,
      status: 'Active',
      isNewArrival: true,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setProducts((prev) => [newProduct, ...prev]);
    showToast(`"${newProduct.name}" published and live on LocalMart!`);
    return newProduct;
  };

  const updateProduct = (productId: string, updates: Partial<Product>) => {
    setProducts((prev) => prev.map((p) => (p.id === productId ? { ...p, ...updates } : p)));
    showToast('Product updated successfully');
  };

  const deleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    showToast('Product removed from catalog', 'info');
  };

  const registerSellerApplication = (
    data: Omit<SellerApplication, 'id' | 'status' | 'submittedAt'>
  ): SellerApplication => {
    const app: SellerApplication = {
      ...data,
      id: `app-${Date.now()}`,
      status: 'Pending',
      submittedAt: new Date().toISOString().slice(0, 10),
    };
    setApplications((prev) => [app, ...prev]);
    showToast('Seller application submitted! Admin can approve it from Admin Dashboard.');
    return app;
  };

  const approveSellerApplication = (appId: string) => {
    const app = applications.find((a) => a.id === appId);
    if (!app) return;
    setApplications((prev) => prev.map((a) => (a.id === appId ? { ...a, status: 'Approved' } : a)));
    const newStore: Store = {
      id: `store-${Date.now()}`,
      name: app.shopName,
      ownerName: app.ownerName,
      email: app.email,
      phone: app.phone,
      address: app.address,
      city: app.city,
      pincode: '560001',
      category: app.category,
      logo: app.logo,
      banner: 'https://images.unsplash.com/photo-1534723452862-4c874018d66d?auto=format&fit=crop&w=1200&q=80',
      rating: 4.8,
      reviewCount: 1,
      isVerified: true,
      status: 'Active',
      deliveryAvailable: true,
      pickupAvailable: true,
      deliveryFee: 35,
      freeDeliveryAbove: 499,
      pickupTime: '30 mins',
      joinedDate: new Date().toISOString().slice(0, 10),
      description: `Verified local ${app.category} shop in ${app.city}.`,
      openHours: '9:00 AM – 9:00 PM',
    };
    setStores((prev) => [newStore, ...prev]);
    showToast(`Approved "${app.shopName}"! Store is now live.`);
  };

  const rejectSellerApplication = (appId: string) => {
    setApplications((prev) => prev.map((a) => (a.id === appId ? { ...a, status: 'Rejected' } : a)));
    showToast('Application rejected', 'info');
  };

  const toggleStoreVerification = (storeId: string) => {
    setStores((prev) =>
      prev.map((s) => (s.id === storeId ? { ...s, isVerified: !s.isVerified } : s))
    );
    showToast('Store verification status updated');
  };

  const updateStoreStatus = (storeId: string, status: Store['status']) => {
    setStores((prev) => prev.map((s) => (s.id === storeId ? { ...s, status } : s)));
    showToast(`Store status updated to ${status}`);
  };

  const updateStoreProfile = (storeId: string, updates: Partial<Store>) => {
    setStores((prev) => prev.map((s) => (s.id === storeId ? { ...s, ...updates } : s)));
    showToast('Shop profile saved');
  };

  const toggleCustomerStatus = (customerId: string) => {
    setCustomers((prev) =>
      prev.map((c) =>
        c.id === customerId ? { ...c, status: c.status === 'Active' ? 'Blocked' : 'Active' } : c
      )
    );
    showToast('Customer status updated');
  };

  const addCategory = (cat: Omit<Category, 'id' | 'productCount'>) => {
    const newCat: Category = {
      ...cat,
      id: `cat-${Date.now()}`,
      productCount: 0,
    };
    setCategories((prev) => [...prev, newCat]);
    showToast(`Category "${cat.name}" added`);
  };

  const toggleCategoryStatus = (categoryId: string) => {
    setCategories((prev) =>
      prev.map((c) => (c.id === categoryId ? { ...c, isActive: !c.isActive } : c))
    );
    showToast('Category status updated');
  };

  const resolveReport = (
    reportId: string,
    action: 'Resolved' | 'Dismissed' | 'SuspendProduct'
  ) => {
    const rep = reports.find((r) => r.id === reportId);
    if (!rep) return;
    if (action === 'SuspendProduct') {
      updateProduct(rep.productId, { status: 'Suspended' });
    }
    setReports((prev) =>
      prev.map((r) =>
        r.id === reportId ? { ...r, status: action === 'Dismissed' ? 'Dismissed' : 'Resolved' } : r
      )
    );
    showToast(
      action === 'SuspendProduct'
        ? `Product "${rep.productName}" suspended & report resolved`
        : `Report marked as ${action}`
    );
  };

  const addReview = (reviewData: Omit<Review, 'id' | 'createdAt' | 'helpfulCount'>) => {
    const newReview: Review = {
      ...reviewData,
      id: `rev-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
      helpfulCount: 0,
    };
    setReviews((prev) => [newReview, ...prev]);
    showToast('Thank you for your review!');
  };

  const updateSettings = (updates: Partial<MarketplaceSettings>) => {
    setSettings((prev) => ({ ...prev, ...updates }));
    showToast('Marketplace settings saved');
  };

  const resetDemoData = () => {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(STORAGE_PREFIX))
      .forEach((k) => localStorage.removeItem(k));
    setProducts(INITIAL_PRODUCTS);
    setStores(INITIAL_STORES);
    setCategories(INITIAL_CATEGORIES);
    setCustomers(INITIAL_CUSTOMERS);
    setOrders(INITIAL_ORDERS);
    setReviews(INITIAL_REVIEWS);
    setReports(INITIAL_REPORTS);
    setApplications(INITIAL_APPLICATIONS);
    setCart([]);
    setFoodCart([]);
    setMenuItems(INITIAL_MENU_ITEMS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setAcceptances(INITIAL_ACCEPTANCES);
    setTickets(INITIAL_TICKETS);
    setCoupons(INITIAL_COUPONS);
    setAppliedCoupon(null);
    setWishlist(['prod-1', 'prod-5', 'prod-10']);
    setSettings(DEFAULT_SETTINGS);
    showToast('All demonstration data reset to defaults', 'info');
  };

  // Multi-Service Extensions
  const pushNotification = (title: string, message: string, orderId?: string) => {
    const item: NotificationItem = {
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      orderId,
      title,
      message,
      channelHint: 'In-App',
      timestamp: new Date().toISOString(),
      isRead: false,
    };
    setNotifications((prev) => [item, ...prev]);
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    showToast('All notifications marked as read', 'info');
  };

  const clearNotifications = () => {
    setNotifications([]);
    showToast('Notifications cleared', 'info');
  };

  const addToFoodCart = (
    item: FoodMenuItem,
    restaurantName: string,
    selectedCustomization?: string,
    specialInstructions?: string
  ) => {
    setFoodCart((prev) => {
      const existing = prev.find(
        (f) => f.item.id === item.id && f.selectedCustomization === selectedCustomization
      );
      if (existing) {
        return prev.map((f) =>
          f.item.id === item.id && f.selectedCustomization === selectedCustomization
            ? { ...f, quantity: f.quantity + 1 }
            : f
        );
      }
      return [...prev, { item, restaurantName, quantity: 1, selectedCustomization, specialInstructions }];
    });
    showToast(`Added "${item.name}" to food cart`);
  };

  const updateFoodCartQty = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      setFoodCart((prev) => prev.filter((f) => f.item.id !== itemId));
      return;
    }
    setFoodCart((prev) => prev.map((f) => (f.item.id === itemId ? { ...f, quantity } : f)));
  };

  const removeFromFoodCart = (itemId: string) => {
    setFoodCart((prev) => prev.filter((f) => f.item.id !== itemId));
  };

  const clearFoodCart = () => setFoodCart([]);

  const placeFoodOrder = ({
    shippingAddress,
    paymentMethod,
    deliveryInstructions = 'Hand it to me',
  }: {
    shippingAddress: string;
    paymentMethod: string;
    deliveryInstructions?: string;
  }): Order | null => {
    if (foodCart.length === 0) return null;
    const subtotal = foodCart.reduce((s, f) => s + f.item.price * f.quantity, 0);
    const deliveryFee = subtotal >= 299 ? 0 : 29;
    const taxAmount = Math.round(subtotal * 0.05);
    const now = new Date().toISOString();
    const restId = foodCart[0].item.restaurantId;
    const restName = foodCart[0].restaurantName;
    const order: Order = {
      id: `FOOD-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      orderType: 'food',
      shipmentTrackingId: `TRK-FD-${Math.floor(10000 + Math.random() * 90000)}`,
      shipmentStageIndex: 0,
      customerId: currentUser?.id || 'cust-1',
      customerName: currentUser?.name || 'Guest Customer',
      customerPhone: currentUser?.phone || '+91 98201 00000',
      storeId: restId,
      storeName: restName,
      items: foodCart.map((f) => ({
        productId: f.item.id,
        productName: f.selectedCustomization
          ? `${f.item.name} (${f.selectedCustomization})`
          : f.item.name,
        productImage: f.item.image,
        price: f.item.price,
        quantity: f.quantity,
        sku: f.item.id.toUpperCase(),
      })),
      subtotal,
      deliveryFee,
      taxAmount,
      total: subtotal + deliveryFee + taxAmount,
      fulfilmentType: 'delivery',
      deliverySpeed: 'express',
      deliverySlot: '25–30 mins Food Express',
      deliveryInstructions,
      deliveryOtp: String(Math.floor(1000 + Math.random() * 9000)),
      deliveryPartner: {
        name: 'Kiran Shetty',
        phone: '+91 98450 88211',
        vehicle: 'EV Delivery Bike • KA-01-EV-2290',
        rating: 4.9,
        etaMinutes: 25,
        distanceKm: 2.2,
      },
      status: 'Pending',
      shippingAddress,
      paymentMethod: `${paymentMethod} (Demo)`,
      createdAt: now,
      estimatedTime: '25–30 mins',
      timeline: [
        { status: 'Pending', timestamp: now, note: `Food order sent to ${restName}` },
      ],
    };
    setOrders((prev) => [order, ...prev]);
    setFoodCart([]);
    pushNotification('Food Order Placed', `Your order ${order.id} from ${restName} is placed.`, order.id);
    showToast(`Food order ${order.id} placed!`);
    return order;
  };

  const addMenuItem = (item: Omit<FoodMenuItem, 'id'>) => {
    const next: FoodMenuItem = { ...item, id: `food-${Date.now()}` };
    setMenuItems((prev) => [next, ...prev]);
    showToast(`Added "${item.name}" to menu`);
  };

  const updateMenuItem = (id: string, updates: Partial<FoodMenuItem>) => {
    setMenuItems((prev) => prev.map((m) => (m.id === id ? { ...m, ...updates } : m)));
    showToast('Menu item updated');
  };

  const deleteMenuItem = (id: string) => {
    setMenuItems((prev) => prev.filter((m) => m.id !== id));
    showToast('Menu item removed', 'info');
  };

  const toggleMenuAvailability = (id: string) => {
    setMenuItems((prev) =>
      prev.map((m) => (m.id === id ? { ...m, isAvailable: !m.isAvailable } : m))
    );
  };

  const acceptAgreement = (agreementId: string, typedName: string): AgreementAcceptance | null => {
    const agr = agreements.find((a) => a.id === agreementId);
    if (!agr || !typedName.trim()) return null;
    const record: AgreementAcceptance = {
      id: `acc-${Date.now()}`,
      agreementId: agr.id,
      agreementTitle: agr.type,
      version: agr.version,
      userId: currentUser?.id || 'guest',
      userName: currentUser?.name || typedName.trim(),
      userRole: currentUser?.role || 'customer',
      acceptedAt: new Date().toISOString(),
      typedConfirmationName: typedName.trim(),
      consentMethod: 'Demo Checkbox + Typed Name (Non-binding Prototype)',
    };
    setAcceptances((prev) => [record, ...prev]);
    showToast(`Demo consent recorded for ${agr.type} (${agr.version})`);
    return record;
  };

  const createTicket = (data: {
    category: SupportTicket['category'];
    orderId?: string;
    subject: string;
    message: string;
  }): SupportTicket => {
    const now = new Date().toISOString();
    const tkt: SupportTicket = {
      id: `TKT-${Math.floor(100 + Math.random() * 900)}`,
      userId: currentUser?.id || 'cust-1',
      userName: currentUser?.name || 'Demo Customer',
      category: data.category,
      orderId: data.orderId,
      subject: data.subject,
      status: 'Open',
      createdAt: now,
      messages: [
        { sender: 'user', text: data.message, timestamp: now },
        {
          sender: 'support',
          text: 'Thanks for reaching out! A demo support agent has logged your ticket.',
          timestamp: now,
        },
      ],
    };
    setTickets((prev) => [tkt, ...prev]);
    showToast(`Support ticket ${tkt.id} created`);
    return tkt;
  };

  const replyTicket = (ticketId: string, text: string, sender: 'user' | 'support' = 'user') => {
    const now = new Date().toISOString();
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? { ...t, messages: [...t.messages, { sender, text, timestamp: now }] }
          : t
      )
    );
  };

  const updateTicketStatus = (ticketId: string, status: SupportTicket['status']) => {
    setTickets((prev) => prev.map((t) => (t.id === ticketId ? { ...t, status } : t)));
    showToast(`Ticket ${ticketId} marked ${status}`);
  };

  const applyCoupon = (code: string): { ok: boolean; message: string } => {
    const found = coupons.find(
      (c) => c.isActive && c.code.toUpperCase() === code.trim().toUpperCase()
    );
    if (!found) {
      return { ok: false, message: 'Invalid or expired coupon code. Try LOCAL50 or FRESH20.' };
    }
    setAppliedCoupon(found);
    showToast(`Coupon ${found.code} applied!`);
    return { ok: true, message: found.description };
  };

  const clearCoupon = () => setAppliedCoupon(null);

  const addCoupon = (coupon: Coupon) => {
    setCoupons((prev) => [coupon, ...prev]);
    showToast(`Coupon ${coupon.code} created`);
  };

  const trackProductView = (productId: string) => {
    setRecentlyViewed((prev) => [productId, ...prev.filter((id) => id !== productId)].slice(0, 8));
  };

  const addRecentSearch = (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    setRecentSearches((prev) => [trimmed, ...prev.filter((s) => s !== trimmed)].slice(0, 6));
  };

  const advanceShipmentStage = (orderId: string) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const current = o.shipmentStageIndex ?? 0;
        const nextIdx = Math.min(11, current + 1);
        const nextStatus: OrderStatus =
          nextIdx >= 11 ? 'Delivered' : nextIdx >= 10 ? 'Dispatched' : nextIdx >= 3 ? 'Packed' : nextIdx >= 2 ? 'Processing' : 'Confirmed';
        return {
          ...o,
          shipmentStageIndex: nextIdx,
          status: nextStatus,
          timeline: [
            ...o.timeline,
            {
              status: nextStatus,
              timestamp: new Date().toISOString(),
              note: `Simulated Valmo Hub Milestone #${nextIdx + 1} completed`,
            },
          ],
        };
      })
    );
    showToast(`Shipment stage updated for ${orderId}`);
  };

  const markDeliveryFailed = (orderId: string, reason: string, rescheduledSlot?: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
            ...o,
            failedReason: reason,
            rescheduledSlot: rescheduledSlot || 'Tomorrow, 10:00 AM – 1:00 PM',
            timeline: [
              ...o.timeline,
              {
                status: 'Delivery Attempt Failed',
                timestamp: new Date().toISOString(),
                note: `Reason: ${reason}. Rescheduled: ${rescheduledSlot || 'Tomorrow, 10 AM – 1 PM'}`,
              },
            ],
          }
          : o
      )
    );
    pushNotification('Delivery Rescheduled', `Order ${orderId} attempt failed (${reason}).`, orderId);
    showToast(`Marked delivery attempt failed for ${orderId}`, 'warning');
  };

  const cancelOrder = (orderId: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
            ...o,
            status: 'Cancelled',
            timeline: [
              ...o.timeline,
              {
                status: 'Cancelled',
                timestamp: new Date().toISOString(),
                note: 'Order cancelled by customer (Demo refund initiated)',
              },
            ],
          }
          : o
      )
    );
    pushNotification('Order Cancelled', `Order ${orderId} was cancelled. Demo refund initiated.`, orderId);
    showToast(`Order ${orderId} cancelled`, 'info');
  };

  const requestOrderReturn = (orderId: string, reason: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
            ...o,
            timeline: [
              ...o.timeline,
              {
                status: 'Return Requested',
                timestamp: new Date().toISOString(),
                note: `Return requested: ${reason} (Demo)`,
              },
            ],
          }
          : o
      )
    );
    pushNotification('Return Request Logged', `Return request for ${orderId} is under review.`, orderId);
    showToast(`Return request submitted for ${orderId}`);
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        selectedCity,
        setSelectedCity,
        products,
        stores,
        categories,
        customers,
        orders,
        reviews,
        reports,
        applications,
        cart,
        wishlist,
        settings,
        toasts,
        showToast,
        dismissToast,
        login,
        quickDemoLogin,
        registerCustomer,
        logout,
        updateCurrentUser,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        toggleWishlist,
        placeMultiStoreOrder,
        updateOrderStatus,
        verifyPickupOrder,
        verifyDeliveryOtp,
        addProduct,
        updateProduct,
        deleteProduct,
        registerSellerApplication,
        approveSellerApplication,
        rejectSellerApplication,
        toggleStoreVerification,
        updateStoreStatus,
        updateStoreProfile,
        toggleCustomerStatus,
        addCategory,
        toggleCategoryStatus,
        resolveReport,
        addReview,
        updateSettings,
        resetDemoData,
        restaurants,
        menuItems,
        foodCart,
        addToFoodCart,
        updateFoodCartQty,
        removeFromFoodCart,
        clearFoodCart,
        placeFoodOrder,
        addMenuItem,
        updateMenuItem,
        deleteMenuItem,
        toggleMenuAvailability,
        notifications,
        markNotificationRead,
        markAllNotificationsRead,
        clearNotifications,
        pushNotification,
        agreements,
        acceptances,
        acceptAgreement,
        tickets,
        createTicket,
        replyTicket,
        updateTicketStatus,
        coupons,
        appliedCoupon,
        applyCoupon,
        clearCoupon,
        addCoupon,
        recentlyViewed,
        trackProductView,
        recentSearches,
        addRecentSearch,
        deliveryAvailable,
        setDeliveryAvailable,
        advanceShipmentStage,
        markDeliveryFailed,
        cancelOrder,
        requestOrderReturn,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

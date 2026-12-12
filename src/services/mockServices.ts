import type {
  AgreementAcceptance,
  AgreementDocument,
  AuthUser,
  CartItem,
  Category,
  NotificationItem,
  Order,
  Product,
  Review,
  SavedAddress,
} from '../types';

export const VALMO_12_STEPS = [
  'Order placed',
  'Order confirmed',
  'Seller preparing order',
  'Order packed',
  'Pickup completed',
  'First-mile processing',
  'Source sorting hub',
  'In transit',
  'Destination sorting hub',
  'Assigned to delivery partner',
  'Out for delivery',
  'Delivery completed',
] as const;

export const authService = {
  getDashboardRoute(role: AuthUser['role']): string {
    switch (role) {
      case 'seller':
        return '/seller/dashboard';
      case 'restaurant':
        return '/restaurant/dashboard';
      case 'delivery':
        return '/delivery/dashboard';
      case 'admin':
        return '/admin/dashboard';
      default:
        return '/account';
    }
  },
  hasRole(user: AuthUser | null, allowedRoles: AuthUser['role'][]): boolean {
    return Boolean(user && allowedRoles.includes(user.role));
  },
};

export const customerService = {
  getProfileCompletion(user: AuthUser | null, addresses: SavedAddress[]): number {
    if (!user) return 0;
    let score = 40;
    if (user.phone?.trim()) score += 20;
    if (user.city?.trim()) score += 20;
    if (addresses.length > 0) score += 20;
    return score;
  },
};

export const categoryService = {
  getActiveCategories(categories: Category[]): Category[] {
    return categories.filter((c) => c.isActive);
  },
  findBySlug(categories: Category[], slug: string): Category | undefined {
    return categories.find((c) => c.slug === slug);
  },
};

export const productService = {
  getActive(products: Product[]): Product[] {
    return products.filter((p) => p.status !== 'Suspended');
  },
  search(products: Product[], query: string): Product[] {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.storeName.toLowerCase().includes(q)
    );
  },
  filterCatalog(
    products: Product[],
    opts: {
      category?: string;
      subcategory?: string;
      brand?: string;
      minRating?: number;
      maxPrice?: number;
      inStockOnly?: boolean;
      onlyDeals?: boolean;
    }
  ): Product[] {
    let list = products.filter((p) => p.status !== 'Suspended');
    if (opts.category && opts.category !== 'All') {
      list = list.filter((p) => p.category === opts.category);
    }
    if (opts.subcategory && opts.subcategory !== 'All') {
      list = list.filter((p) => p.subcategory === opts.subcategory);
    }
    if (opts.brand && opts.brand !== 'All') {
      list = list.filter((p) => p.brand === opts.brand);
    }
    if (opts.minRating && opts.minRating > 0) {
      list = list.filter((p) => p.rating >= opts.minRating!);
    }
    if (opts.inStockOnly) {
      list = list.filter((p) => p.stock > 0);
    }
    if (opts.onlyDeals) {
      list = list.filter((p) => p.isTopDeal || p.originalPrice > p.sellingPrice);
    }
    if (typeof opts.maxPrice === 'number') {
      list = list.filter((p) => p.sellingPrice <= opts.maxPrice!);
    }
    return list;
  },
};

export const searchService = {
  searchAll(products: Product[], query: string): Product[] {
    return productService.search(products, query);
  },
};

export const cartService = {
  calculateTotals(cart: CartItem[], deliveryFee = 0, discount = 0) {
    const subtotal = cart.reduce((sum, i) => sum + i.product.sellingPrice * i.quantity, 0);
    const mrpSavings = cart.reduce(
      (sum, i) => sum + Math.max(0, i.product.originalPrice - i.product.sellingPrice) * i.quantity,
      0
    );
    const total = Math.max(0, subtotal + deliveryFee - discount);
    const itemCount = cart.reduce((sum, i) => sum + i.quantity, 0);
    return { subtotal, mrpSavings, deliveryFee, discount, total, itemCount };
  },
};

export const wishlistService = {
  getWishlistedProducts(products: Product[], wishlistIds: string[]): Product[] {
    return products.filter((p) => wishlistIds.includes(p.id));
  },
};

export const orderService = {
  filterByType(orders: Order[], type: 'all' | 'product' | 'grocery' | 'food'): Order[] {
    if (type === 'all') return orders;
    return orders.filter((o) => (o.orderType || 'product') === type);
  },
  getCustomerOrders(orders: Order[], customerId: string): Order[] {
    return orders.filter((o) => o.customerId === customerId);
  },
};

export const addressService = {
  getDefault(addresses: SavedAddress[]): SavedAddress | undefined {
    return addresses.find((a) => a.isDefault) || addresses[0];
  },
};

export const notificationService = {
  getForUser(notifications: NotificationItem[], userId: string): NotificationItem[] {
    return notifications.filter((n) => !n.userId || n.userId === userId);
  },
  getUnreadCount(notifications: NotificationItem[], userId: string): number {
    return notifications.filter((n) => !n.isRead && (!n.userId || n.userId === userId)).length;
  },
};

export const reviewService = {
  getByCustomer(reviews: Review[], customerId: string): Review[] {
    return reviews.filter((r) => r.customerId === customerId);
  },
  getByProduct(reviews: Review[], productId: string): Review[] {
    return reviews.filter((r) => r.productId === productId);
  },
};

export const mockProductService = productService;
export const mockOrderService = orderService;

export const mockTrackingService = {
  getStageIndex(order: Order): number {
    if (typeof order.shipmentStageIndex === 'number') return order.shipmentStageIndex;
    switch (order.status) {
      case 'Pending':
        return 0;
      case 'Confirmed':
        return 1;
      case 'Processing':
      case 'Preparing':
        return 2;
      case 'Packed':
        return 3;
      case 'Dispatched':
        return 10;
      case 'Delivered':
      case 'Collected':
        return 11;
      default:
        return 0;
    }
  },
};

export const mockAgreementService = {
  isAccepted(acceptances: AgreementAcceptance[], agreement: AgreementDocument, userId: string): boolean {
    return acceptances.some(
      (a) => a.agreementId === agreement.id && a.version === agreement.version && a.userId === userId
    );
  },
};

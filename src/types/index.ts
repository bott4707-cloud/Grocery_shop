export type UserRole = 'customer' | 'seller' | 'admin';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  avatar?: string;
  city?: string;
  address?: string;
  storeId?: string; // If role === 'seller'
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
  description: string;
  image: string;
  subcategories: string[];
  productCount: number;
  isActive: boolean;
}

export interface Store {
  id: string;
  name: string;
  ownerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  pincode: string;
  category: string;
  logo: string;
  banner: string;
  rating: number;
  reviewCount: number;
  isVerified: boolean;
  status: 'Active' | 'Pending' | 'Suspended';
  deliveryAvailable: boolean;
  pickupAvailable: boolean;
  deliveryFee: number;
  freeDeliveryAbove: number;
  pickupTime: string;
  joinedDate: string;
  description: string;
  openHours: string;
}

export interface Product {
  id: string;
  storeId: string;
  storeName: string;
  name: string;
  description: string;
  category: string;
  subcategory: string;
  sellingPrice: number;
  originalPrice: number;
  stock: number;
  sku: string;
  brand: string;
  images: string[];
  rating: number;
  reviewCount: number;
  status: 'Active' | 'Draft' | 'Suspended' | 'Out of Stock';
  isFeatured?: boolean;
  isTopDeal?: boolean;
  isNewArrival?: boolean;
  createdAt: string;
  tags?: string[];
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  ordersCount: number;
  totalSpent: number;
  joinedDate: string;
  status: 'Active' | 'Blocked';
  avatar: string;
}

export type FulfilmentType = 'delivery' | 'pickup';

export type DeliverySpeed = 'express' | 'same_day' | 'standard';

export interface DeliveryPartner {
  name: string;
  phone: string;
  vehicle: string;
  rating: number;
  etaMinutes: number;
  distanceKm: number;
}

export type DeliveryOrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Processing'
  | 'Packed'
  | 'Dispatched'
  | 'Delivered';

export type PickupOrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Preparing'
  | 'Ready for Pickup'
  | 'Collected';

export type OrderStatus = DeliveryOrderStatus | PickupOrderStatus | 'Cancelled';

export interface OrderItem {
  productId: string;
  productName: string;
  productImage: string;
  price: number;
  quantity: number;
  sku: string;
}

export interface OrderTimelineEvent {
  status: string;
  timestamp: string;
  note: string;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  storeId: string;
  storeName: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  fulfilmentType: FulfilmentType;
  deliverySpeed?: DeliverySpeed;
  deliverySlot?: string;
  deliveryInstructions?: string;
  deliveryOtp?: string;
  deliveryPartner?: DeliveryPartner;
  status: OrderStatus;
  pickupCode?: string;
  pickupVerified?: boolean;
  shippingAddress?: string;
  paymentMethod: string;
  createdAt: string;
  estimatedTime: string;
  timeline: OrderTimelineEvent[];
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Review {
  id: string;
  productId: string;
  productName: string;
  storeId: string;
  storeName: string;
  customerId: string;
  customerName: string;
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
  helpfulCount: number;
  verifiedPurchase: boolean;
}

export interface ProductReport {
  id: string;
  productId: string;
  productName: string;
  storeName: string;
  reportedBy: string;
  reason: string;
  details: string;
  status: 'Open' | 'Resolved' | 'Dismissed';
  createdAt: string;
}

export interface SellerApplication {
  id: string;
  ownerName: string;
  shopName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  category: string;
  logo: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  submittedAt: string;
}

export interface MarketplaceSettings {
  siteName: string;
  tagline: string;
  supportEmail: string;
  supportPhone: string;
  commissionRate: number;
  defaultDeliveryFee: number;
  freeDeliveryThreshold: number;
  enablePickup: boolean;
  enableSellerRegistration: boolean;
  maintenanceMode: boolean;
}

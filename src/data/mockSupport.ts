import type { Coupon, NotificationItem, SupportTicket } from '../types';

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    userId: 'cust-1',
    orderId: 'ORD-2026-1001',
    title: 'Out for Delivery',
    message: 'Rider Ramesh Gowda is on the way with your Anand Kirana order (ORD-2026-1001).',
    channelHint: 'SMS/WhatsApp Ready',
    timestamp: '2026-12-12T18:35:00',
    isRead: false,
  },
  {
    id: 'notif-2',
    userId: 'cust-1',
    orderId: 'ORD-2026-1002',
    title: 'Ready for Store Pickup',
    message: 'Your TechHub Digital Plaza order is ready at Counter #2. Pickup Code: LM-7K4P.',
    channelHint: 'In-App',
    timestamp: '2026-12-12T17:10:00',
    isRead: false,
  },
  {
    id: 'notif-3',
    userId: 'cust-2',
    orderId: 'ORD-2026-1003',
    title: 'Pickup Order Pending Confirmation',
    message: 'Your order ORD-2026-1003 at Anand Kirana & Organic Mart is awaiting confirmation.',
    channelHint: 'In-App',
    timestamp: '2026-12-12T14:20:00',
    isRead: false,
  },
  {
    id: 'notif-4',
    userId: 'seller-store-1',
    orderId: 'ORD-2026-1012',
    title: 'New Incoming Order',
    message: 'Priya Iyer placed a new delivery order (ORD-2026-1012) for ₹680.',
    channelHint: 'In-App',
    timestamp: '2026-12-12T14:00:00',
    isRead: false,
  },
];

export const INITIAL_COUPONS: Coupon[] = [
  {
    code: 'LOCAL50',
    description: 'Flat ₹50 off on orders above ₹399',
    flatDiscount: 50,
    minOrder: 399,
    isActive: true,
  },
  {
    code: 'FRESH20',
    description: '20% off (up to ₹150) on Groceries & Produce',
    discountPercent: 20,
    minOrder: 249,
    isActive: true,
  },
  {
    code: 'FOOD100',
    description: 'Flat ₹100 off on Food Orders above ₹499',
    flatDiscount: 100,
    minOrder: 499,
    isActive: true,
  },
];

export const INITIAL_TICKETS: SupportTicket[] = [
  {
    id: 'TKT-901',
    userId: 'cust-1',
    userName: 'Aarav Mehta',
    category: 'Delivery',
    orderId: 'ORD-2026-1001',
    subject: 'Requesting contactless doorstep drop',
    status: 'In Progress',
    createdAt: '2026-12-12T12:10:00',
    messages: [
      {
        sender: 'user',
        text: 'Hi, please ask the rider to leave the grocery bag at Flat 402 door.',
        timestamp: '2026-12-12T12:10:00',
      },
      {
        sender: 'support',
        text: 'Noted! We have updated your delivery instructions on ORD-2026-1001 (Demo Support).',
        timestamp: '2026-12-12T12:14:00',
      },
    ],
  },
];

export const SUPPORT_FAQS = [
  {
    q: 'How does Store Pickup work on LocalMart?',
    a: 'Select Store Pickup at checkout for zero delivery fee. Once the shop marks your order Ready for Pickup, show your 4-character pickup code at the counter.',
  },
  {
    q: 'Are payments and GPS tracking real in this prototype?',
    a: 'No. This is a frontend-only demonstration. Payments, OTPs, and map tracking are simulated using mock data and browser state.',
  },
  {
    q: 'How can I cancel or request a return for an order?',
    a: 'Open My Orders, choose an active order to cancel before dispatch, or request a demo return on delivered retail orders.',
  },
  {
    q: 'How do I preview Seller, Restaurant, Delivery, or Admin dashboards?',
    a: 'Use the Role Switcher in the top utility bar or Account menu to switch between Customer, Seller, Restaurant Partner, Delivery Partner, and Admin.',
  },
];

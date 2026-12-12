import type { UserRole } from '../types';

export interface DemoAccountRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  demoPassword: string;
  role: UserRole;
  city: string;
  address: string;
  status: 'Active' | 'Blocked';
  storeId?: string;
  restaurantId?: string;
  deliveryPartnerId?: string;
  savedAddresses?: { id: string; label: string; address: string; isDefault?: boolean }[];
  defaultWishlist?: string[];
}

export const SEEDED_DEMO_ACCOUNTS: DemoAccountRecord[] = [
  // 2 Customers
  {
    id: 'cust-1',
    name: 'Aarav Mehta',
    email: 'aarav.mehta@example.in',
    phone: '+91 98201 55443',
    demoPassword: 'demo1234',
    role: 'customer',
    city: 'Bengaluru',
    address: 'Flat 402, Palm Grove Apartments, Indiranagar, Bengaluru 560038',
    status: 'Active',
    savedAddresses: [
      { id: 'addr-1', label: 'Home', address: 'Flat 402, Palm Grove Apartments, Indiranagar, Bengaluru 560038', isDefault: true },
      { id: 'addr-2', label: 'Office', address: 'WeWork Galaxy, 43 Residency Road, Bengaluru 560025' },
    ],
    defaultWishlist: ['prod-1', 'prod-5'],
  },
  {
    id: 'cust-2',
    name: 'Priya Iyer',
    email: 'priya.iyer@example.in',
    phone: '+91 98451 66772',
    demoPassword: 'demo1234',
    role: 'customer',
    city: 'Bengaluru',
    address: '19, 12th Main, HAL 2nd Stage, Indiranagar, Bengaluru 560008',
    status: 'Active',
    savedAddresses: [
      { id: 'addr-3', label: 'Home', address: '19, 12th Main, HAL 2nd Stage, Indiranagar, Bengaluru 560008', isDefault: true },
    ],
    defaultWishlist: ['prod-10', 'prod-27'],
  },

  // 2 Sellers
  {
    id: 'seller-store-1',
    name: 'Rajesh Anand',
    email: 'rajesh@anandkirana.in',
    phone: '+91 98201 11223',
    demoPassword: 'demo1234',
    role: 'seller',
    city: 'Bengaluru',
    address: '14, MG Road, Indiranagar, Bengaluru',
    status: 'Active',
    storeId: 'store-1',
  },
  {
    id: 'seller-store-2',
    name: 'Vikramaditya Nair',
    email: 'vikram@techhubplaza.in',
    phone: '+91 98450 22334',
    demoPassword: 'demo1234',
    role: 'seller',
    city: 'Bengaluru',
    address: 'Shop 8, SP Road Electronics Market, Bengaluru',
    status: 'Active',
    storeId: 'store-2',
  },

  // 2 Restaurant Partners
  {
    id: 'rest-owner-rest-1',
    name: 'Spice & Curry Partner',
    email: 'partner@spicekitchen.in',
    phone: '+91 80 4123 9901',
    demoPassword: 'demo1234',
    role: 'restaurant',
    city: 'Bengaluru',
    address: '104, 12th Main, Indiranagar, Bengaluru',
    status: 'Active',
    restaurantId: 'rest-1',
  },
  {
    id: 'rest-owner-rest-2',
    name: 'Udupi Darshini Partner',
    email: 'partner@udupidarshini.in',
    phone: '+91 80 4123 9902',
    demoPassword: 'demo1234',
    role: 'restaurant',
    city: 'Bengaluru',
    address: '22, 11th Main, Jayanagar, Bengaluru',
    status: 'Active',
    restaurantId: 'rest-2',
  },

  // 2 Delivery Partners
  {
    id: 'dp-1',
    name: 'Ramesh Gowda',
    email: 'ramesh.rider@localmart.in',
    phone: '+91 98455 77102',
    demoPassword: 'demo1234',
    role: 'delivery',
    city: 'Bengaluru',
    address: 'Indiranagar Hub, Bengaluru',
    status: 'Active',
    deliveryPartnerId: 'dp-1',
  },
  {
    id: 'dp-2',
    name: 'Vikram Singh',
    email: 'vikram.rider@localmart.in',
    phone: '+91 98114 99208',
    demoPassword: 'demo1234',
    role: 'delivery',
    city: 'New Delhi',
    address: 'Hauz Khas Hub, New Delhi',
    status: 'Active',
    deliveryPartnerId: 'dp-2',
  },

  // 1 Admin
  {
    id: 'admin-1',
    name: 'Meera Krishnan',
    email: 'admin@localmart.in',
    phone: '+91 80 4567 8900',
    demoPassword: 'demo1234',
    role: 'admin',
    city: 'Bengaluru',
    address: 'LocalMart HQ, Bengaluru',
    status: 'Active',
  },
];

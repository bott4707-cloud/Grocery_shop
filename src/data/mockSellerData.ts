export type SellerWorkspaceType = 'grocery' | 'general' | 'restaurant' | 'wholesale';

export interface SellerReturnRequest {
  id: string;
  orderId: string;
  customerName: string;
  productName: string;
  amount: number;
  reason: string;
  evidenceNote: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Disputed';
  refundStatus: 'Pending' | 'Initiated' | 'Completed' | 'Not Applicable';
  sellerResponse?: string;
  requestedAt: string;
}

export interface SellerPayout {
  id: string;
  period: string;
  grossAmount: number;
  commission: number;
  shippingDeduction: number;
  taxes: number;
  netPayable: number;
  status: 'Pending' | 'Completed';
  settledAt?: string;
  utr?: string;
}

export interface SellerCampaign {
  id: string;
  name: string;
  type: 'Coupon' | 'Flash Discount' | 'Sponsored Ad';
  discountLabel: string;
  budget: number;
  impressions: number;
  clicks: number;
  conversions: number;
  status: 'Active' | 'Scheduled' | 'Paused';
  schedule: string;
}

export interface StockMovement {
  id: string;
  sku: string;
  productName: string;
  location: string;
  change: string;
  reason: string;
  timestamp: string;
}

export const INITIAL_SELLER_RETURNS: SellerReturnRequest[] = [
  {
    id: 'RET-401',
    orderId: 'ORD-2026-1013',
    customerName: 'Aarav Mehta',
    productName: 'Kashmiri Mamra Almonds & Walnut Combo (500g)',
    amount: 749,
    reason: 'Outer jar seal slightly loose on arrival',
    evidenceNote: 'Customer uploaded 2 photos of jar lid (Demo evidence)',
    status: 'Pending',
    refundStatus: 'Pending',
    requestedAt: '2026-12-11',
  },
  {
    id: 'RET-398',
    orderId: 'ORD-2026-1004',
    customerName: 'Rohan Joshi',
    productName: 'Men Pure Linen Mandarin Collar Shirt',
    amount: 1499,
    reason: 'Size exchange requested (M to L)',
    evidenceNote: 'Tags intact, unworn',
    status: 'Approved',
    refundStatus: 'Completed',
    sellerResponse: 'Approved for pickup & instant demo refund.',
    requestedAt: '2026-12-06',
  },
];

export const INITIAL_SELLER_PAYOUTS: SellerPayout[] = [
  {
    id: 'PAY-2026-12A',
    period: 'Dec 08 – Dec 12, 2026',
    grossAmount: 14250,
    commission: 855,
    shippingDeduction: 290,
    taxes: 712,
    netPayable: 12393,
    status: 'Pending',
  },
  {
    id: 'PAY-2026-12B',
    period: 'Dec 01 – Dec 07, 2026',
    grossAmount: 24800,
    commission: 1488,
    shippingDeduction: 480,
    taxes: 1240,
    netPayable: 21592,
    status: 'Completed',
    settledAt: '2026-12-08',
    utr: 'UTR-LM-9948102',
  },
  {
    id: 'PAY-2026-11D',
    period: 'Nov 24 – Nov 30, 2026',
    grossAmount: 19400,
    commission: 1164,
    shippingDeduction: 350,
    taxes: 970,
    netPayable: 16916,
    status: 'Completed',
    settledAt: '2026-12-01',
    utr: 'UTR-LM-9910445',
  },
];

export const INITIAL_SELLER_CAMPAIGNS: SellerCampaign[] = [
  {
    id: 'CMP-101',
    name: 'Weekend Fresh Grocery Boost',
    type: 'Flash Discount',
    discountLabel: '15% OFF on ₹499+',
    budget: 1500,
    impressions: 4820,
    clicks: 612,
    conversions: 84,
    status: 'Active',
    schedule: 'Dec 10 – Dec 15, 2026',
  },
  {
    id: 'CMP-102',
    name: 'Top Search Sponsored Listing',
    type: 'Sponsored Ad',
    discountLabel: 'CPC ₹4.50',
    budget: 2500,
    impressions: 8340,
    clicks: 940,
    conversions: 112,
    status: 'Active',
    schedule: 'Dec 01 – Dec 31, 2026',
  },
];

export const INITIAL_STOCK_MOVEMENTS: StockMovement[] = [
  {
    id: 'MOV-1',
    sku: 'AKM-OIL-001',
    productName: 'Organic Cold-Pressed Groundnut Oil (1L)',
    location: 'Indiranagar Main Store',
    change: '+20',
    reason: 'Batch #B-2026-12 Restock',
    timestamp: '2026-12-12 09:30',
  },
  {
    id: 'MOV-2',
    sku: 'AKM-VEG-003',
    productName: 'Farm Fresh Organic Vegetable Basket (3 kg)',
    location: 'Indiranagar Cold Room',
    change: '-2',
    reason: 'Perishable spoilage / damaged adjustment',
    timestamp: '2026-12-12 08:15',
  },
  {
    id: 'MOV-3',
    sku: 'THP-AUD-005',
    productName: 'SonicWave ANC Wireless Headphones',
    location: 'SP Road Hub',
    change: '-1',
    reason: 'Reserved for Order ORD-2026-1002',
    timestamp: '2026-12-11 17:40',
  },
];

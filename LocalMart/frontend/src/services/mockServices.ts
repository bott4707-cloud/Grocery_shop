import type { AgreementAcceptance, AgreementDocument, Order, Product } from '../types';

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

export const mockProductService = {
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
};

export const mockOrderService = {
  filterByType(orders: Order[], type: 'all' | 'product' | 'grocery' | 'food'): Order[] {
    if (type === 'all') return orders;
    return orders.filter((o) => (o.orderType || 'product') === type);
  },
};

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

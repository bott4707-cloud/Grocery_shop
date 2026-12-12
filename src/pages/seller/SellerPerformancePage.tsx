import React from 'react';
import { CheckCircle2, ShieldCheck, Star } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const SellerPerformancePage: React.FC = () => {
  const { currentUser, stores, products, orders } = useApp();
  const storeId = currentUser?.storeId || stores[0]?.id;
  const store = stores.find((s) => s.id === storeId) || stores[0];
  const myOrders = orders.filter((o) => o.storeId === storeId);
  const myProducts = products.filter((p) => p.storeId === storeId);

  const cancelled = myOrders.filter((o) => o.status === 'Cancelled').length;
  const cancelRate = myOrders.length ? Math.round((cancelled / myOrders.length) * 100) : 0;
  const avgRating = myProducts.length
    ? (myProducts.reduce((s, p) => s + p.rating, 0) / myProducts.length).toFixed(1)
    : String(store.rating);

  const metrics = [
    { label: 'Order Acceptance Rate', value: '98.5%', target: 'Target: ≥ 95%', good: true },
    { label: 'Fulfilment Rate', value: '97.4%', target: 'Target: ≥ 95%', good: true },
    { label: 'Cancellation Rate', value: `${cancelRate}%`, target: 'Target: < 2%', good: cancelRate <= 2 },
    { label: 'Return Rate', value: '1.8%', target: 'Target: < 4%', good: true },
    { label: 'Refund Rate', value: '1.2%', target: 'Target: < 3%', good: true },
    { label: 'Avg Handover Time', value: '18 mins', target: 'Target: < 30 mins', good: true },
    { label: 'Product Ratings', value: `${avgRating} ★`, target: `${store.reviewCount} reviews`, good: true },
    { label: 'Customer Complaints', value: '0 Open', target: 'Target: 0', good: true },
    { label: 'Product Quality Score', value: '96 / 100', target: 'Verified Local', good: true },
    { label: 'Policy Compliance', value: '100%', target: 'Zero violations', good: true },
  ];

  const recommendations = [
    'Keep high-demand grocery items stocked above 15 units to prevent out-of-stock cancellations.',
    'Confirm incoming pickup orders within 5 minutes to boost your Store Pickup badge ranking.',
    'Add 3+ high-resolution photos and clear SKU details to raise listing quality scores above 90%.',
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-[#E4EBE6] p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-[#168A55] flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-display font-bold text-lg text-[#172B4D]">
              Seller Performance & Account Health
            </h2>
            <p className="text-xs text-[#66756D]">
              Live operational health scorecard for {store.name}.
            </p>
          </div>
        </div>
        <span className="px-3.5 py-1.5 rounded-full bg-emerald-50 text-[#15803D] text-xs font-bold border border-emerald-200 flex items-center gap-1.5">
          <Star className="w-3.5 h-3.5 fill-current" /> Account Standing: Excellent
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {metrics.map((m) => (
          <div key={m.label} className="bg-white rounded-2xl border border-[#E4EBE6] p-4 space-y-1 shadow-xs">
            <div className="text-xs text-[#66756D]">{m.label}</div>
            <div className={`text-xl font-display font-extrabold ${m.good ? 'text-[#168A55]' : 'text-[#D97706]'}`}>
              {m.value}
            </div>
            <div className="text-[11px] text-[#66756D]">{m.target}</div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-[#E4EBE6] p-5 space-y-3 shadow-xs">
        <h3 className="font-display font-bold text-base text-[#172B4D]">
          Actionable Recommendations
        </h3>
        <div className="space-y-2">
          {recommendations.map((rec) => (
            <div
              key={rec}
              className="p-3 rounded-xl bg-[#F7F9F7] border border-[#E4EBE6] text-xs text-[#263A32] flex items-start gap-2.5"
            >
              <CheckCircle2 className="w-4 h-4 text-[#168A55] shrink-0 mt-0.5" />
              <span>{rec}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

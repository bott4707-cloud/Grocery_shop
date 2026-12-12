import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  IndianRupee,
  Package,
  PlusCircle,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { INITIAL_SELLER_PAYOUTS, INITIAL_SELLER_RETURNS } from '../../data/mockSellerData';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatDateTime, formatINR } from '../../utils/format';

const WEEKLY_SALES = [
  { day: 'Mon', sales: 4200, orders: 6 },
  { day: 'Tue', sales: 5800, orders: 8 },
  { day: 'Wed', sales: 4950, orders: 7 },
  { day: 'Thu', sales: 7400, orders: 11 },
  { day: 'Fri', sales: 8900, orders: 14 },
  { day: 'Sat', sales: 12400, orders: 19 },
  { day: 'Sun', sales: 10200, orders: 15 },
];

export const SellerOverviewPage: React.FC = () => {
  const { currentUser, products, orders, stores } = useApp();
  const storeId = currentUser?.storeId || stores[0]?.id;
  const store = stores.find((s) => s.id === storeId);

  const myProducts = products.filter((p) => p.storeId === storeId);
  const myOrders = orders.filter((o) => o.storeId === storeId);

  // Dynamically calculated metrics from shared mock data
  const todaySales = myOrders
    .filter((o) => o.status !== 'Cancelled')
    .slice(0, 3)
    .reduce((s, o) => s + o.total, 0);
  const newOrdersCount = myOrders.filter((o) => o.status === 'Pending').length;
  const awaitingFulfilment = myOrders.filter((o) =>
    ['Confirmed', 'Processing', 'Preparing', 'Packed'].includes(o.status)
  ).length;
  const deliveredOrders = myOrders.filter((o) =>
    ['Delivered', 'Collected'].includes(o.status)
  ).length;
  const pendingReturns = INITIAL_SELLER_RETURNS.filter((r) => r.status === 'Pending').length;
  const lowStockCount = myProducts.filter((p) => p.stock <= 10).length;

  const grossSales = myOrders.reduce((s, o) => s + o.total, 0);
  const netEarnings = Math.round(grossSales * 0.91);
  const availablePayout = INITIAL_SELLER_PAYOUTS.filter((p) => p.status === 'Pending').reduce(
    (s, p) => s + p.netPayable,
    0
  );

  const bestSelling = [...myProducts]
    .sort((a, b) => b.reviewCount - a.reviewCount)
    .slice(0, 4);

  const stats = [
    {
      label: "Today's Sales",
      value: formatINR(todaySales),
      icon: <TrendingUp className="w-5 h-5 text-[#168A55]" />,
      bg: 'bg-emerald-50',
    },
    {
      label: 'Total Orders',
      value: myOrders.length,
      icon: <ShoppingBag className="w-5 h-5 text-[#172B4D]" />,
      bg: 'bg-slate-100',
    },
    {
      label: 'New Orders',
      value: newOrdersCount,
      icon: <Clock className="w-5 h-5 text-[#FF9F1C]" />,
      bg: 'bg-amber-50',
    },
    {
      label: 'Awaiting Fulfilment',
      value: awaitingFulfilment,
      icon: <Package className="w-5 h-5 text-[#2563EB]" />,
      bg: 'bg-blue-50',
    },
    {
      label: 'Delivered Orders',
      value: deliveredOrders,
      icon: <CheckCircle2 className="w-5 h-5 text-[#15803D]" />,
      bg: 'bg-emerald-50',
    },
    {
      label: 'Pending Returns',
      value: pendingReturns,
      icon: <RotateCcw className="w-5 h-5 text-[#D97706]" />,
      bg: 'bg-amber-50',
    },
    {
      label: 'Low-Stock Items',
      value: lowStockCount,
      icon: <AlertTriangle className="w-5 h-5 text-[#DC2626]" />,
      bg: 'bg-rose-50',
    },
    {
      label: 'Net Seller Earnings',
      value: formatINR(netEarnings),
      icon: <IndianRupee className="w-5 h-5 text-[#168A55]" />,
      bg: 'bg-emerald-50',
    },
    {
      label: 'Available Payout',
      value: formatINR(availablePayout),
      icon: <Wallet className="w-5 h-5 text-[#172B4D]" />,
      bg: 'bg-slate-100',
    },
  ];

  const importantTasks = [
    {
      title: `${newOrdersCount} new order(s) need acceptance`,
      to: '/seller/orders/new',
      urgent: newOrdersCount > 0,
    },
    {
      title: `${lowStockCount} product(s) are low or out of stock`,
      to: '/seller/inventory',
      urgent: lowStockCount > 0,
    },
    {
      title: `${pendingReturns} return request(s) awaiting seller response`,
      to: '/seller/returns',
      urgent: pendingReturns > 0,
    },
    {
      title: 'Review Seller Agreement & Commission Terms',
      to: '/seller/agreements',
      urgent: false,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Store Header */}
      <div className="bg-white rounded-2xl border border-[#E4EBE6] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-[#172B4D]">
            {store?.name || 'Seller Command Center'}
          </h2>
          <p className="text-xs text-[#66756D]">
            {store?.address}, {store?.city} • {store?.openHours}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/seller/finance"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#E4EBE6] text-[#263A32] hover:bg-slate-50 text-xs font-semibold"
          >
            <Wallet className="w-4 h-4 text-[#168A55]" /> Payouts & Finance
          </Link>
          <Link
            to="/seller/add-product"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#168A55] hover:bg-[#116B45] text-white text-xs font-semibold transition-colors"
          >
            <PlusCircle className="w-4 h-4" /> Add New Product
          </Link>
        </div>
      </div>

      {/* 9 Actionable KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {stats.map((st) => (
          <div
            key={st.label}
            className="bg-white rounded-2xl border border-[#E4EBE6] p-4 flex items-center gap-3 shadow-xs"
          >
            <div className={`w-10 h-10 rounded-xl ${st.bg} flex items-center justify-center shrink-0`}>
              {st.icon}
            </div>
            <div className="min-w-0">
              <div className="text-[11px] text-[#66756D] truncate">{st.label}</div>
              <div className="text-lg font-display font-extrabold text-[#172B4D]">
                {st.value}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Sales Graph + Account Health & Tasks */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white rounded-2xl border border-[#E4EBE6] p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display font-bold text-base text-[#172B4D]">
                Weekly Sales Performance
              </h3>
              <p className="text-xs text-[#66756D]">Combined Delivery & Store Pickup revenue (₹)</p>
            </div>
            <Link to="/seller/analytics" className="text-xs font-semibold text-[#168A55] hover:underline">
              Full Analytics →
            </Link>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={WEEKLY_SALES}>
                <defs>
                  <linearGradient id="sellerSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#168A55" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#168A55" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4EBE6" />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="sales"
                  stroke="#168A55"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#sellerSales)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-4">
          {/* Account Health Card */}
          <div className="bg-white rounded-2xl border border-[#E4EBE6] p-5 space-y-3 shadow-xs">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-sm text-[#172B4D] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#168A55]" /> Account Health
              </h3>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#15803D]">
                Healthy (98%)
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-xl bg-[#F7F9F7]">
                <div className="text-[#66756D]">Fulfilment Rate</div>
                <div className="font-bold text-[#172B4D] text-sm">97.4%</div>
              </div>
              <div className="p-2.5 rounded-xl bg-[#F7F9F7]">
                <div className="text-[#66756D]">Seller Rating</div>
                <div className="font-bold text-[#172B4D] text-sm">{store?.rating || 4.8} ★</div>
              </div>
            </div>
            <Link
              to="/seller/performance"
              className="block text-xs font-semibold text-[#168A55] hover:underline"
            >
              View Performance Metrics →
            </Link>
          </div>

          {/* Important Tasks */}
          <div className="bg-white rounded-2xl border border-[#E4EBE6] p-5 space-y-3 shadow-xs">
            <h3 className="font-display font-bold text-sm text-[#172B4D]">Important Tasks</h3>
            <div className="space-y-2">
              {importantTasks.map((t) => (
                <Link
                  key={t.title}
                  to={t.to}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#F7F9F7] hover:bg-emerald-50 border border-[#E4EBE6] text-xs font-medium text-[#263A32]"
                >
                  <span className="flex items-center gap-2">
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        t.urgent ? 'bg-[#FF9F1C]' : 'bg-[#168A55]'
                      }`}
                    />
                    {t.title}
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#66756D] shrink-0" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Best-Selling Products & Recent Activities */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E4EBE6] p-5 space-y-3 shadow-xs">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-base text-[#172B4D]">Best-Selling Products</h3>
            <Link to="/seller/products" className="text-xs font-semibold text-[#168A55] hover:underline">
              Catalogue →
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {bestSelling.map((p) => (
              <div key={p.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-semibold text-[#172B4D]">{p.name}</div>
                  <div className="text-[#66756D]">
                    SKU: {p.sku} • {p.reviewCount} reviews • Stock: {p.stock}
                  </div>
                </div>
                <div className="font-bold text-[#168A55]">{formatINR(p.sellingPrice)}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E4EBE6] p-5 space-y-3 shadow-xs">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-base text-[#172B4D] flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#168A55]" /> Recent Shop Activities
            </h3>
            <Link to="/seller/orders/new" className="text-xs font-semibold text-[#168A55] hover:underline">
              All Orders →
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {myOrders.slice(0, 4).map((o) => (
              <div key={o.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-semibold text-[#172B4D]">
                    {o.id} — {o.customerName}
                  </div>
                  <div className="text-[#66756D]">{formatDateTime(o.createdAt)}</div>
                </div>
                <StatusBadge status={o.status} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

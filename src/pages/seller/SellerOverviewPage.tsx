import React from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  IndianRupee,
  Package,
  PlusCircle,
  ShoppingBag,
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

  const totalSales = myOrders.reduce((s, o) => s + o.total, 0);
  const pendingOrders = myOrders.filter(
    (o) => !['Delivered', 'Collected', 'Cancelled'].includes(o.status)
  ).length;
  const completedOrders = myOrders.filter((o) =>
    ['Delivered', 'Collected'].includes(o.status)
  ).length;

  const stats = [
    {
      label: 'Total Products',
      value: myProducts.length,
      icon: <Package className="w-5 h-5 text-[#0866E8]" />,
      bg: 'bg-blue-50',
    },
    {
      label: 'Total Orders',
      value: myOrders.length,
      icon: <ShoppingBag className="w-5 h-5 text-indigo-600" />,
      bg: 'bg-indigo-50',
    },
    {
      label: 'Total Sales',
      value: formatINR(totalSales),
      icon: <IndianRupee className="w-5 h-5 text-emerald-600" />,
      bg: 'bg-emerald-50',
    },
    {
      label: 'Pending Orders',
      value: pendingOrders,
      icon: <Clock className="w-5 h-5 text-[#FF6B00]" />,
      bg: 'bg-orange-50',
    },
    {
      label: 'Completed Orders',
      value: completedOrders,
      icon: <CheckCircle2 className="w-5 h-5 text-emerald-600" />,
      bg: 'bg-emerald-50',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-[#10264A]">
            {store?.name || 'Seller Overview'}
          </h2>
          <p className="text-xs text-slate-500">
            {store?.address}, {store?.city} • {store?.openHours}
          </p>
        </div>
        <Link
          to="/seller/add-product"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0866E8] hover:bg-[#0652BC] text-white text-xs font-semibold transition-colors"
        >
          <PlusCircle className="w-4 h-4" /> Add New Product
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {stats.map((st) => (
          <div
            key={st.label}
            className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-3.5 shadow-xs"
          >
            <div className={`w-11 h-11 rounded-xl ${st.bg} flex items-center justify-center shrink-0`}>
              {st.icon}
            </div>
            <div>
              <div className="text-xs text-slate-500">{st.label}</div>
              <div className="text-xl font-display font-extrabold text-[#10264A]">
                {st.value}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Sales Chart */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-display font-bold text-base text-[#10264A]">
              Weekly Sales Performance
            </h3>
            <p className="text-xs text-slate-500">Combined Delivery & Store Pickup revenue (₹)</p>
          </div>
          <Link to="/seller/analytics" className="text-xs font-semibold text-[#0866E8] hover:underline">
            Full Analytics →
          </Link>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={WEEKLY_SALES}>
              <defs>
                <linearGradient id="sellerSales" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0866E8" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#0866E8" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="day" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="sales"
                stroke="#0866E8"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#sellerSales)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Orders Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-display font-bold text-base text-[#10264A]">Recent Shop Orders</h3>
          <Link to="/seller/orders/new" className="text-xs font-semibold text-[#0866E8] hover:underline">
            Manage Orders →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
              <tr>
                <th className="px-5 py-3">Order ID</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Fulfilment</th>
                <th className="px-5 py-3">Total</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {myOrders.slice(0, 6).map((o) => (
                <tr key={o.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3 font-semibold text-[#10264A]">
                    <div>{o.id}</div>
                    <div className="text-[11px] text-slate-400 font-normal">
                      {formatDateTime(o.createdAt)}
                    </div>
                  </td>
                  <td className="px-5 py-3">{o.customerName}</td>
                  <td className="px-5 py-3 capitalize font-medium">
                    {o.fulfilmentType === 'pickup' ? 'Store Pickup' : 'Home Delivery'}
                  </td>
                  <td className="px-5 py-3 font-bold text-[#10264A]">{formatINR(o.total)}</td>
                  <td className="px-5 py-3">
                    <StatusBadge status={o.status} />
                  </td>
                </tr>
              ))}
              {myOrders.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-slate-400">
                    No orders yet for this shop.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

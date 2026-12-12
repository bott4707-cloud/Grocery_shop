import React from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  IndianRupee,
  Package,
  ShoppingBag,
  Store,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatINR } from '../../utils/format';

const GMV_DATA = [
  { month: 'Jul', gmv: 142000 },
  { month: 'Aug', gmv: 178000 },
  { month: 'Sep', gmv: 195000 },
  { month: 'Oct', gmv: 234000 },
  { month: 'Nov', gmv: 289000 },
  { month: 'Dec', gmv: 312000 },
];

export const AdminOverviewPage: React.FC = () => {
  const { stores, products, customers, orders, applications, reports } = useApp();

  const totalGmv = orders.reduce((s, o) => s + o.total, 0);
  const pendingApps = applications.filter((a) => a.status === 'Pending').length;
  const openReports = reports.filter((r) => r.status === 'Open').length;

  const deliveryOrders = orders.filter((o) => o.fulfilmentType === 'delivery').length;
  const pickupOrders = orders.filter((o) => o.fulfilmentType === 'pickup').length;
  const pieData = [
    { name: 'Home Delivery', value: deliveryOrders },
    { name: 'Store Pickup', value: pickupOrders },
  ];

  const stats = [
    {
      label: 'Total Local Shops',
      value: stores.length,
      icon: <Store className="w-5 h-5 text-[#168A55]" />,
      bg: 'bg-emerald-50',
    },
    {
      label: 'Active Products',
      value: products.filter((p) => p.status === 'Active').length,
      icon: <Package className="w-5 h-5 text-indigo-600" />,
      bg: 'bg-indigo-50',
    },
    {
      label: 'Customers',
      value: customers.length,
      icon: <Users className="w-5 h-5 text-emerald-600" />,
      bg: 'bg-emerald-50',
    },
    {
      label: 'Total Orders',
      value: orders.length,
      icon: <ShoppingBag className="w-5 h-5 text-[#FF9F1C]" />,
      bg: 'bg-orange-50',
    },
    {
      label: 'Order Volume',
      value: formatINR(totalGmv),
      icon: <IndianRupee className="w-5 h-5 text-emerald-600" />,
      bg: 'bg-emerald-50',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Alert Pills */}
      {(pendingApps > 0 || openReports > 0) && (
        <div className="flex flex-wrap gap-3">
          {pendingApps > 0 && (
            <Link
              to="/admin/applications"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-800 hover:bg-amber-100"
            >
              <Store className="w-4 h-4 text-[#FF9F1C]" />
              {pendingApps} Seller Application(s) awaiting review →
            </Link>
          )}
          {openReports > 0 && (
            <Link
              to="/admin/reports"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800 hover:bg-rose-100"
            >
              <AlertTriangle className="w-4 h-4 text-rose-600" />
              {openReports} Open Product Report(s) →
            </Link>
          )}
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {stats.map((st) => (
          <div
            key={st.label}
            className="bg-white rounded-2xl border border-[#E4EBE6] p-4 flex items-center gap-3 shadow-xs"
          >
            <div className={`w-10 h-10 rounded-xl ${st.bg} flex items-center justify-center shrink-0`}>
              {st.icon}
            </div>
            <div>
              <div className="text-xs text-slate-500">{st.label}</div>
              <div className="text-xl font-display font-extrabold text-[#172B4D]">
                {st.value}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white rounded-2xl border border-[#E4EBE6] p-5 shadow-xs">
          <h3 className="font-display font-bold text-base text-[#172B4D] mb-4">
            Marketplace Gross Merchandise Value (₹)
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={GMV_DATA}>
                <defs>
                  <linearGradient id="adminGmv" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#168A55" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#168A55" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="gmv"
                  stroke="#168A55"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#adminGmv)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white rounded-2xl border border-[#E4EBE6] p-5 shadow-xs flex flex-col">
          <h3 className="font-display font-bold text-base text-[#172B4D] mb-2">
            Fulfilment Mix
          </h3>
          <div className="h-52 w-full flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={75}
                  paddingAngle={4}
                >
                  <Cell fill="#168A55" />
                  <Cell fill="#FF9F1C" />
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-5 text-xs font-semibold">
            <span className="flex items-center gap-1.5 text-[#168A55]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#168A55]" /> Delivery ({deliveryOrders})
            </span>
            <span className="flex items-center gap-1.5 text-[#FF9F1C]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#FF9F1C]" /> Pickup ({pickupOrders})
            </span>
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-2xl border border-[#E4EBE6] overflow-hidden shadow-xs">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-display font-bold text-base text-[#172B4D]">
            Latest Marketplace Orders
          </h3>
          <Link to="/admin/orders" className="text-xs font-semibold text-[#168A55] hover:underline">
            View All →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
              <tr>
                <th className="px-5 py-3">Order ID</th>
                <th className="px-5 py-3">Shop</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Total</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.slice(0, 6).map((o) => (
                <tr key={o.id}>
                  <td className="px-5 py-3 font-semibold text-[#172B4D]">{o.id}</td>
                  <td className="px-5 py-3">{o.storeName}</td>
                  <td className="px-5 py-3">{o.customerName}</td>
                  <td className="px-5 py-3 font-bold">{formatINR(o.total)}</td>
                  <td className="px-5 py-3">
                    <StatusBadge status={o.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

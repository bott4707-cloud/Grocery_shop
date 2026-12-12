import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatDateTime, formatINR } from '../../utils/format';

export const AdminCategoriesPage: React.FC = () => {
  const { categories, addCategory, toggleCategoryStatus } = useApp();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addCategory({
      name: name.trim(),
      slug: name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      icon: 'Grid',
      description: description.trim() || 'Local neighborhood category',
      image:
        'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80',
      subcategories: ['General'],
      isActive: true,
    });
    setName('');
    setDescription('');
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6">
      <form
        onSubmit={handleAdd}
        className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 h-fit space-y-3"
      >
        <h3 className="font-display font-bold text-base text-[#10264A]">Add New Category</h3>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Category Name
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Pet Care & Supplies"
            className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Description</label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="w-full py-2.5 rounded-xl bg-[#0866E8] text-white text-xs font-semibold cursor-pointer"
        >
          Create Category
        </button>
      </form>

      <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
            <tr>
              <th className="px-5 py-3">Category</th>
              <th className="px-5 py-3">Subcategories</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3 text-right">Toggle</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {categories.map((c) => (
              <tr key={c.id}>
                <td className="px-5 py-3 font-semibold text-[#10264A]">{c.name}</td>
                <td className="px-5 py-3 text-xs text-slate-500">
                  {c.subcategories.join(', ')}
                </td>
                <td className="px-5 py-3">
                  <StatusBadge status={c.isActive ? 'Active' : 'Draft'} />
                </td>
                <td className="px-5 py-3 text-right">
                  <button
                    onClick={() => toggleCategoryStatus(c.id)}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold cursor-pointer"
                  >
                    {c.isActive ? 'Disable' : 'Enable'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const AdminOrdersPage: React.FC = () => {
  const { orders } = useApp();
  const [filter, setFilter] = useState<'all' | 'delivery' | 'pickup'>('all');

  const filtered = orders.filter((o) =>
    filter === 'all' ? true : o.fulfilmentType === filter
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display font-bold text-lg text-[#10264A]">
          All Marketplace Orders ({filtered.length})
        </h2>
        <div className="flex bg-white border border-slate-200 rounded-xl p-1 gap-1">
          {(['all', 'delivery', 'pickup'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                filter === f ? 'bg-[#0866E8] text-white' : 'text-slate-600'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
              <tr>
                <th className="px-5 py-3">Order ID</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Shop</th>
                <th className="px-5 py-3">Fulfilment</th>
                <th className="px-5 py-3">Total</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((o) => (
                <tr key={o.id}>
                  <td className="px-5 py-3">
                    <div className="font-semibold text-[#10264A]">{o.id}</div>
                    <div className="text-[11px] text-slate-400">
                      {formatDateTime(o.createdAt)}
                    </div>
                  </td>
                  <td className="px-5 py-3">{o.customerName}</td>
                  <td className="px-5 py-3">{o.storeName}</td>
                  <td className="px-5 py-3 capitalize">
                    {o.fulfilmentType === 'pickup'
                      ? `Pickup (${o.pickupCode || '-'})`
                      : 'Delivery'}
                  </td>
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

export const AdminAnalyticsPage: React.FC = () => {
  const { stores, orders } = useApp();

  const cityData = Array.from(
    stores.reduce((map, s) => {
      const storeOrders = orders.filter((o) => o.storeId === s.id);
      const rev = storeOrders.reduce((sum, o) => sum + o.total, 0);
      map.set(s.city, (map.get(s.city) || 0) + rev);
      return map;
    }, new Map<string, number>())
  ).map(([city, revenue]) => ({ city, revenue }));

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <h3 className="font-display font-bold text-base text-[#10264A] mb-4">
          Order Revenue by City (₹)
        </h3>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={cityData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="city" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="revenue" fill="#0866E8" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export const AdminSettingsPage: React.FC = () => {
  const { settings, updateSettings, resetDemoData } = useApp();
  const [form, setForm] = useState(settings);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(form);
  };

  return (
    <form
      onSubmit={handleSave}
      className="max-w-2xl bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xs"
    >
      <h2 className="font-display font-bold text-lg text-[#10264A]">Marketplace Settings</h2>
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Site Name</label>
          <input
            type="text"
            value={form.siteName}
            onChange={(e) => setForm({ ...form, siteName: e.target.value })}
            className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Commission Rate (%)
          </label>
          <input
            type="number"
            value={form.commissionRate}
            onChange={(e) => setForm({ ...form, commissionRate: Number(e.target.value) })}
            className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
          />
        </div>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Default Delivery Fee (₹)
          </label>
          <input
            type="number"
            value={form.defaultDeliveryFee}
            onChange={(e) => setForm({ ...form, defaultDeliveryFee: Number(e.target.value) })}
            className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Free Delivery Threshold (₹)
          </label>
          <input
            type="number"
            value={form.freeDeliveryThreshold}
            onChange={(e) =>
              setForm({ ...form, freeDeliveryThreshold: Number(e.target.value) })
            }
            className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
          />
        </div>
      </div>

      <div className="space-y-2 pt-2">
        <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
          <input
            type="checkbox"
            checked={form.enablePickup}
            onChange={(e) => setForm({ ...form, enablePickup: e.target.checked })}
          />
          Enable Store Pickup Marketplace-Wide
        </label>
        <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
          <input
            type="checkbox"
            checked={form.enableSellerRegistration}
            onChange={(e) =>
              setForm({ ...form, enableSellerRegistration: e.target.checked })
            }
          />
          Allow New Seller Registrations
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
        <button
          type="button"
          onClick={resetDemoData}
          className="px-4 py-2 rounded-xl border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-50 cursor-pointer"
        >
          Reset All Demo Data
        </button>
        <button
          type="submit"
          className="px-6 py-2.5 rounded-xl bg-[#0866E8] text-white text-sm font-semibold cursor-pointer"
        >
          Save Settings
        </button>
      </div>
    </form>
  );
};

export const AdminAgreementsPage: React.FC = () => {
  const { agreements, acceptances } = useApp();
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5">
        <h2 className="font-display font-bold text-lg text-[#10264A]">
          Agreement & Consent Records ({acceptances.length} recorded)
        </h2>
        <p className="text-xs text-slate-500">
          Demo-only consent log across {agreements.length} sample platform agreements.
        </p>
      </div>
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
            <tr>
              <th className="px-5 py-3">Agreement</th>
              <th className="px-5 py-3">Version</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Effective</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {agreements.map((a) => (
              <tr key={a.id}>
                <td className="px-5 py-3 font-semibold text-[#10264A]">{a.type}</td>
                <td className="px-5 py-3">{a.version}</td>
                <td className="px-5 py-3"><StatusBadge status={a.status} /></td>
                <td className="px-5 py-3 text-slate-500">{a.effectiveDate}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const AdminSupportPage: React.FC = () => {
  const { tickets, updateTicketStatus, coupons, addCoupon } = useApp();
  const [code, setCode] = useState('');
  const [desc, setDesc] = useState('');
  const [flat, setFlat] = useState('50');

  const handleAddCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    addCoupon({
      code: code.trim().toUpperCase(),
      description: desc.trim() || `Flat ₹${flat} off (Demo)`,
      flatDiscount: Number(flat) || 50,
      minOrder: 299,
      isActive: true,
    });
    setCode('');
    setDesc('');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <h2 className="font-display font-bold text-lg text-[#10264A]">
          Support Tickets ({tickets.length})
        </h2>
        <div className="space-y-3">
          {tickets.map((t) => (
            <div key={t.id} className="p-4 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-bold text-sm text-[#10264A]">{t.id}: {t.subject}</div>
                <div className="text-xs text-slate-500">{t.userName} • {t.category}</div>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={t.status} />
                {t.status !== 'Resolved' && (
                  <button
                    onClick={() => updateTicketStatus(t.id, 'Resolved')}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    Mark Resolved
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <h2 className="font-display font-bold text-lg text-[#10264A]">
          Coupons & Promotions ({coupons.length})
        </h2>
        <form onSubmit={handleAddCoupon} className="flex flex-wrap gap-2">
          <input
            type="text"
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Code (e.g. SAVE100)"
            className="border border-slate-200 rounded-xl px-3 py-2 text-xs uppercase"
          />
          <input
            type="text"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="Description"
            className="border border-slate-200 rounded-xl px-3 py-2 text-xs flex-1 min-w-[160px]"
          />
          <input
            type="number"
            value={flat}
            onChange={(e) => setFlat(e.target.value)}
            placeholder="Discount ₹"
            className="border border-slate-200 rounded-xl px-3 py-2 text-xs w-28"
          />
          <button type="submit" className="px-4 py-2 rounded-xl bg-[#0866E8] text-white text-xs font-semibold cursor-pointer">
            Add Coupon
          </button>
        </form>
      </div>
    </div>
  );
};

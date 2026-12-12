import React, { useState } from 'react';
import { Megaphone, PlusCircle, Tag } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { INITIAL_SELLER_CAMPAIGNS, type SellerCampaign } from '../../data/mockSellerData';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatINR } from '../../utils/format';

export const SellerMarketingPage: React.FC = () => {
  const { coupons, addCoupon, showToast } = useApp();
  const [campaigns, setCampaigns] = useState<SellerCampaign[]>(INITIAL_SELLER_CAMPAIGNS);

  const [campName, setCampName] = useState('');
  const [campType, setCampType] = useState<SellerCampaign['type']>('Flash Discount');
  const [discountLabel, setDiscountLabel] = useState('10% OFF');
  const [budget, setBudget] = useState('1000');
  const [schedule, setSchedule] = useState('Dec 15 – Dec 25, 2026');

  const [couponCode, setCouponCode] = useState('');
  const [couponOff, setCouponOff] = useState('50');

  const handleCreateCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!campName.trim()) return;
    const created: SellerCampaign = {
      id: `CMP-${Math.floor(200 + Math.random() * 800)}`,
      name: campName.trim(),
      type: campType,
      discountLabel,
      budget: Number(budget) || 1000,
      impressions: 0,
      clicks: 0,
      conversions: 0,
      status: 'Scheduled',
      schedule,
    };
    setCampaigns((prev) => [created, ...prev]);
    setCampName('');
    showToast(`Campaign "${created.name}" scheduled (Demo)`);
  };

  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    addCoupon({
      code: couponCode.trim().toUpperCase(),
      description: `Store coupon: ₹${couponOff} OFF (Demo)`,
      flatDiscount: Number(couponOff) || 50,
      minOrder: 299,
      isActive: true,
    });
    setCouponCode('');
  };

  const toggleCampaignStatus = (id: string) => {
    setCampaigns((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, status: c.status === 'Active' ? 'Paused' : 'Active' } : c
      )
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Create Campaign */}
        <form
          onSubmit={handleCreateCampaign}
          className="lg:col-span-7 bg-white rounded-2xl border border-[#E4EBE6] p-5 space-y-4 shadow-xs"
        >
          <h2 className="font-display font-bold text-base text-[#172B4D] flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-[#FF9F1C]" /> Create Promotion / Ad Campaign
          </h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Campaign Name *
              </label>
              <input
                type="text"
                required
                value={campName}
                onChange={(e) => setCampName(e.target.value)}
                placeholder="e.g., New Year Grocery Sale"
                className="w-full border border-[#E4EBE6] rounded-xl px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Type</label>
              <select
                value={campType}
                onChange={(e) => setCampType(e.target.value as SellerCampaign['type'])}
                className="w-full border border-[#E4EBE6] rounded-xl px-3 py-2 text-xs"
              >
                <option>Flash Discount</option>
                <option>Coupon</option>
                <option>Sponsored Ad</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Offer / Bid Label
              </label>
              <input
                type="text"
                value={discountLabel}
                onChange={(e) => setDiscountLabel(e.target.value)}
                className="w-full border border-[#E4EBE6] rounded-xl px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Schedule Window
              </label>
              <input
                type="text"
                value={schedule}
                onChange={(e) => setSchedule(e.target.value)}
                className="w-full border border-[#E4EBE6] rounded-xl px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Budget (₹ Demo)
              </label>
              <input
                type="number"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="w-full border border-[#E4EBE6] rounded-xl px-3 py-2 text-xs"
              />
            </div>
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#168A55] hover:bg-[#116B45] text-white text-xs font-semibold cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" /> Schedule Campaign
          </button>
        </form>

        {/* Create Store Coupon */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E4EBE6] p-5 space-y-4 shadow-xs">
          <h2 className="font-display font-bold text-base text-[#172B4D] flex items-center gap-2">
            <Tag className="w-4 h-4 text-[#168A55]" /> Store Coupons ({coupons.length})
          </h2>
          <form onSubmit={handleCreateCoupon} className="flex gap-2">
            <input
              type="text"
              required
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              placeholder="Code (e.g. SHOP100)"
              className="flex-1 border border-[#E4EBE6] rounded-xl px-3 py-2 text-xs uppercase"
            />
            <input
              type="number"
              value={couponOff}
              onChange={(e) => setCouponOff(e.target.value)}
              placeholder="₹ Off"
              className="w-20 border border-[#E4EBE6] rounded-xl px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#FF9F1C] text-white text-xs font-semibold cursor-pointer"
            >
              Create
            </button>
          </form>
          <div className="space-y-2 max-h-44 overflow-y-auto">
            {coupons.map((c) => (
              <div
                key={c.code}
                className="p-2.5 rounded-xl bg-[#F7F9F7] border border-[#E4EBE6] flex items-center justify-between text-xs"
              >
                <div>
                  <span className="font-bold text-[#172B4D] font-mono">{c.code}</span>
                  <div className="text-[11px] text-[#66756D]">{c.description}</div>
                </div>
                <StatusBadge status={c.isActive ? 'Active' : 'Draft'} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Campaign Performance Table */}
      <div className="bg-white rounded-2xl border border-[#E4EBE6] overflow-hidden shadow-xs">
        <div className="px-5 py-4 border-b border-slate-100 font-display font-bold text-base text-[#172B4D]">
          Promotion & Ad Performance
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 text-[#66756D] text-xs uppercase">
              <tr>
                <th className="px-5 py-3">Campaign</th>
                <th className="px-5 py-3">Type</th>
                <th className="px-5 py-3">Budget</th>
                <th className="px-5 py-3">Impressions / Clicks</th>
                <th className="px-5 py-3">Conversions</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {campaigns.map((cmp) => (
                <tr key={cmp.id}>
                  <td className="px-5 py-3">
                    <div className="font-semibold text-[#172B4D]">{cmp.name}</div>
                    <div className="text-[11px] text-[#66756D]">{cmp.schedule}</div>
                  </td>
                  <td className="px-5 py-3">{cmp.type}</td>
                  <td className="px-5 py-3 font-semibold">{formatINR(cmp.budget)}</td>
                  <td className="px-5 py-3">
                    {cmp.impressions.toLocaleString()} / {cmp.clicks}
                  </td>
                  <td className="px-5 py-3 font-bold text-[#168A55]">{cmp.conversions}</td>
                  <td className="px-5 py-3">
                    <StatusBadge status={cmp.status === 'Scheduled' ? 'Pending' : cmp.status} />
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => toggleCampaignStatus(cmp.id)}
                      className="px-3 py-1 rounded-lg bg-[#F7F9F7] border border-[#E4EBE6] text-xs font-semibold cursor-pointer"
                    >
                      {cmp.status === 'Active' ? 'Pause' : 'Activate'}
                    </button>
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

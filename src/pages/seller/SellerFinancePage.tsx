import React from 'react';
import { Download, IndianRupee, Wallet } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { INITIAL_SELLER_PAYOUTS, INITIAL_SELLER_RETURNS } from '../../data/mockSellerData';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatINR } from '../../utils/format';

export const SellerFinancePage: React.FC = () => {
  const { currentUser, orders, stores, settings, showToast } = useApp();
  const storeId = currentUser?.storeId || stores[0]?.id;
  const myOrders = orders.filter((o) => o.storeId === storeId && o.status !== 'Cancelled');

  const grossSales = myOrders.reduce((s, o) => s + o.total, 0);
  const commissions = Math.round((grossSales * settings.commissionRate) / 100);
  const shippingDeductions = myOrders.filter((o) => o.fulfilmentType === 'delivery').length * 35;
  const discounts = Math.round(grossSales * 0.04);
  const taxes = Math.round(grossSales * 0.05);
  const refunds = INITIAL_SELLER_RETURNS.filter((r) => r.refundStatus === 'Completed').reduce(
    (s, r) => s + r.amount,
    0
  );
  const netSales = Math.max(0, grossSales - discounts - refunds);
  const netPayable = Math.max(0, netSales - commissions - shippingDeductions - taxes);

  const pendingPayouts = INITIAL_SELLER_PAYOUTS.filter((p) => p.status === 'Pending').reduce(
    (s, p) => s + p.netPayable,
    0
  );
  const completedPayouts = INITIAL_SELLER_PAYOUTS.filter((p) => p.status === 'Completed').reduce(
    (s, p) => s + p.netPayable,
    0
  );

  const handleDownloadCsv = () => {
    const header = 'Order ID,Customer,Gross (INR),Commission,Shipping,GST,Net Payable\n';
    const rows = myOrders
      .map((o) => {
        const comm = Math.round((o.total * settings.commissionRate) / 100);
        const ship = o.fulfilmentType === 'delivery' ? 35 : 0;
        const gst = Math.round(o.total * 0.05);
        const net = o.total - comm - ship - gst;
        return `${o.id},"${o.customerName}",${o.total},${comm},${ship},${gst},${net}`;
      })
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `localmart-seller-settlement-${storeId}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded demo settlement CSV report');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-[#E4EBE6] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-lg text-[#172B4D]">
            Finance, Commissions & Payout Settlements
          </h2>
          <p className="text-xs text-[#66756D]">
            Order-level financial breakdown calculated from mock orders ({settings.commissionRate}% platform commission).
          </p>
        </div>
        <button
          onClick={handleDownloadCsv}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#168A55] hover:bg-[#116B45] text-white text-xs font-semibold cursor-pointer"
        >
          <Download className="w-4 h-4" /> Download CSV Report
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Gross Sales', val: formatINR(grossSales), color: 'text-[#172B4D]' },
          { label: 'Net Sales', val: formatINR(netSales), color: 'text-[#168A55]' },
          { label: 'Commissions & Fees', val: `-${formatINR(commissions + shippingDeductions)}`, color: 'text-[#D97706]' },
          { label: 'Taxes & Refunds', val: `-${formatINR(taxes + refunds)}`, color: 'text-[#DC2626]' },
          { label: 'Net Payable', val: formatINR(netPayable), color: 'text-[#168A55]' },
          { label: 'Pending Payouts', val: formatINR(pendingPayouts), color: 'text-[#FF9F1C]' },
          { label: 'Completed Payouts', val: formatINR(completedPayouts), color: 'text-[#15803D]' },
          { label: 'Promo Discounts', val: formatINR(discounts), color: 'text-[#66756D]' },
        ].map((item) => (
          <div key={item.label} className="bg-white rounded-2xl border border-[#E4EBE6] p-4 shadow-xs">
            <div className="text-xs text-[#66756D]">{item.label}</div>
            <div className={`text-xl font-display font-extrabold mt-1 ${item.color}`}>
              {item.val}
            </div>
          </div>
        ))}
      </div>

      {/* Settlement History */}
      <div className="bg-white rounded-2xl border border-[#E4EBE6] overflow-hidden shadow-xs">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2 font-display font-bold text-base text-[#172B4D]">
          <Wallet className="w-4 h-4 text-[#168A55]" /> Settlement History (Demo)
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 text-[#66756D] text-xs uppercase">
              <tr>
                <th className="px-5 py-3">Payout ID</th>
                <th className="px-5 py-3">Period</th>
                <th className="px-5 py-3">Gross</th>
                <th className="px-5 py-3">Deductions</th>
                <th className="px-5 py-3">Net Payable</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {INITIAL_SELLER_PAYOUTS.map((pay) => (
                <tr key={pay.id}>
                  <td className="px-5 py-3 font-semibold text-[#172B4D]">
                    <div>{pay.id}</div>
                    {pay.utr && <div className="text-[11px] text-[#66756D]">{pay.utr}</div>}
                  </td>
                  <td className="px-5 py-3">{pay.period}</td>
                  <td className="px-5 py-3">{formatINR(pay.grossAmount)}</td>
                  <td className="px-5 py-3 text-[#D97706]">
                    -{formatINR(pay.commission + pay.shippingDeduction + pay.taxes)}
                  </td>
                  <td className="px-5 py-3 font-bold text-[#168A55]">{formatINR(pay.netPayable)}</td>
                  <td className="px-5 py-3">
                    <StatusBadge status={pay.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order-Level Financial Breakdown */}
      <div className="bg-white rounded-2xl border border-[#E4EBE6] overflow-hidden shadow-xs">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2 font-display font-bold text-base text-[#172B4D]">
          <IndianRupee className="w-4 h-4 text-[#168A55]" /> Order-Level Transaction History
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 text-[#66756D] text-xs uppercase">
              <tr>
                <th className="px-5 py-3">Order ID</th>
                <th className="px-5 py-3">Gross</th>
                <th className="px-5 py-3">Commission ({settings.commissionRate}%)</th>
                <th className="px-5 py-3">Shipping</th>
                <th className="px-5 py-3">Tax (5%)</th>
                <th className="px-5 py-3">Net Settlement</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {myOrders.map((o) => {
                const comm = Math.round((o.total * settings.commissionRate) / 100);
                const ship = o.fulfilmentType === 'delivery' ? 35 : 0;
                const gst = Math.round(o.total * 0.05);
                const net = o.total - comm - ship - gst;
                return (
                  <tr key={o.id}>
                    <td className="px-5 py-3 font-semibold text-[#172B4D]">{o.id}</td>
                    <td className="px-5 py-3">{formatINR(o.total)}</td>
                    <td className="px-5 py-3 text-[#D97706]">-{formatINR(comm)}</td>
                    <td className="px-5 py-3 text-[#D97706]">-{formatINR(ship)}</td>
                    <td className="px-5 py-3 text-[#66756D]">-{formatINR(gst)}</td>
                    <td className="px-5 py-3 font-bold text-[#168A55]">{formatINR(net)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

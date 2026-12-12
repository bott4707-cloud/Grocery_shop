import React, { useState } from 'react';
import { Bike, CheckCircle2, IndianRupee, MapPin, ShieldCheck, XCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import type { Order } from '../../types';
import { formatINR } from '../../utils/format';

export const DeliveryOverviewPage: React.FC = () => {
  const { orders, currentUser, deliveryAvailable, setDeliveryAvailable } = useApp();
  const riderName = currentUser?.name?.split(' (')[0] || 'Ramesh Gowda';
  const deliveryOrders = orders.filter(
    (o) => o.fulfilmentType === 'delivery' && (!o.deliveryPartner || o.deliveryPartner.name === riderName)
  );
  const active = deliveryOrders.filter((o) => !['Delivered', 'Cancelled'].includes(o.status));
  const completed = deliveryOrders.filter((o) => o.status === 'Delivered');
  const demoEarnings = completed.length * 65;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-[#E4EBE6] p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-[#168A55] flex items-center justify-center">
            <Bike className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-display font-bold text-lg text-[#172B4D]">
              {riderName} — Delivery Partner
            </h2>
            <p className="text-xs text-slate-500">Ather 450X EV • KA-03-EV-4821 • Bengaluru Zone</p>
          </div>
        </div>

        <button
          onClick={() => setDeliveryAvailable(!deliveryAvailable)}
          className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
            deliveryAvailable
              ? 'bg-emerald-600 text-white'
              : 'bg-slate-200 text-slate-700'
          }`}
        >
          Status: {deliveryAvailable ? 'Online & Available' : 'Offline'}
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#E4EBE6] p-4">
          <div className="text-xs text-slate-500">Assigned / Active Tasks</div>
          <div className="text-2xl font-display font-extrabold text-[#168A55] mt-1">{active.length}</div>
        </div>
        <div className="bg-white rounded-2xl border border-[#E4EBE6] p-4">
          <div className="text-xs text-slate-500">Completed Deliveries</div>
          <div className="text-2xl font-display font-extrabold text-emerald-700 mt-1">{completed.length}</div>
        </div>
        <div className="bg-white rounded-2xl border border-[#E4EBE6] p-4">
          <div className="text-xs text-slate-500">Demo Earnings</div>
          <div className="text-2xl font-display font-extrabold text-[#172B4D] mt-1 flex items-center gap-1">
            <IndianRupee className="w-5 h-5 text-emerald-600" />
            {demoEarnings}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-[#E4EBE6] p-4">
          <div className="text-xs text-slate-500">Partner Rating</div>
          <div className="text-2xl font-display font-extrabold text-amber-600 mt-1">4.9 ★</div>
        </div>
      </div>
    </div>
  );
};

export const DeliveryTasksPage: React.FC<{ historyOnly?: boolean }> = ({ historyOnly = false }) => {
  const { orders, currentUser, updateOrderStatus, verifyDeliveryOtp, markDeliveryFailed } = useApp();
  const riderName = currentUser?.name?.split(' (')[0] || 'Ramesh Gowda';
  const [otpOrder, setOtpOrder] = useState<Order | null>(null);
  const [enteredOtp, setEnteredOtp] = useState('');
  const [failOrder, setFailOrder] = useState<Order | null>(null);
  const [failReason, setFailReason] = useState('Customer unavailable at doorstep');

  const tasks = orders.filter((o) => {
    if (o.fulfilmentType !== 'delivery') return false;
    if (o.deliveryPartner && o.deliveryPartner.name !== riderName) return false;
    if (historyOnly) return o.status === 'Delivered' || o.status === 'Cancelled' || !!o.failedReason;
    return o.status !== 'Delivered' && o.status !== 'Cancelled';
  });

  const handleOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpOrder) return;
    if (verifyDeliveryOtp(otpOrder.id, enteredOtp)) {
      setOtpOrder(null);
      setEnteredOtp('');
    }
  };

  const handleFail = (e: React.FormEvent) => {
    e.preventDefault();
    if (!failOrder) return;
    markDeliveryFailed(failOrder.id, failReason);
    setFailOrder(null);
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-[#E4EBE6] p-5">
        <h2 className="font-display font-bold text-lg text-[#172B4D]">
          {historyOnly ? `Delivery History (${tasks.length})` : `Active Delivery Tasks (${tasks.length})`}
        </h2>
        <p className="text-xs text-slate-500">
          Demo delivery partner workflow: accept pickup, mark out for delivery, verify OTP, or log failed attempt.
        </p>
      </div>

      {tasks.map((order) => (
        <div key={order.id} className="bg-white rounded-2xl border border-[#E4EBE6] p-5 space-y-3 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-[#172B4D]">{order.id}</span>
              <StatusBadge status={order.status} />
            </div>
            <span className="font-bold text-sm text-[#172B4D]">{formatINR(order.total)}</span>
          </div>

          <div className="grid sm:grid-cols-2 gap-3 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl">
            <div>
              <strong>Pickup From:</strong> {order.storeName}
            </div>
            <div className="flex items-start gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#168A55] shrink-0 mt-0.5" />
              <span>
                <strong>Drop to {order.customerName}:</strong> {order.shippingAddress}
              </span>
            </div>
          </div>

          {!historyOnly && (
            <div className="flex flex-wrap gap-2 justify-end">
              {order.status !== 'Dispatched' && (
                <button
                  onClick={() =>
                    updateOrderStatus(order.id, 'Dispatched', 'Rider accepted & marked Out for Delivery')
                  }
                  className="px-4 py-2 rounded-xl bg-[#168A55] text-white text-xs font-semibold cursor-pointer"
                >
                  Accept & Mark Out for Delivery
                </button>
              )}
              {order.status === 'Dispatched' && (
                <>
                  <button
                    onClick={() => setFailOrder(order)}
                    className="px-3.5 py-2 rounded-xl border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Report Delivery Issue
                  </button>
                  <button
                    onClick={() => {
                      setOtpOrder(order);
                      setEnteredOtp(order.deliveryOtp || '');
                    }}
                    className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" /> Enter Demo OTP & Deliver
                  </button>
                </>
              )}
            </div>
          )}

          {order.status === 'Delivered' && (
            <div className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" /> Delivered & verified (Demo)
            </div>
          )}
        </div>
      ))}

      <Modal open={!!otpOrder} onClose={() => setOtpOrder(null)} title="Enter Demo Delivery OTP">
        {otpOrder && (
          <form onSubmit={handleOtp} className="space-y-4">
            <div className="text-xs text-slate-600">
              Demo OTP for <strong>{otpOrder.id}</strong>: <strong className="font-mono">{otpOrder.deliveryOtp || 'Any'}</strong>
            </div>
            <input
              type="text"
              required
              value={enteredOtp}
              onChange={(e) => setEnteredOtp(e.target.value)}
              className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2.5 text-sm font-mono"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
            >
              Verify OTP & Mark Delivered
            </button>
          </form>
        )}
      </Modal>

      <Modal open={!!failOrder} onClose={() => setFailOrder(null)} title="Report Delivery Attempt Failure">
        <form onSubmit={handleFail} className="space-y-4">
          <select
            value={failReason}
            onChange={(e) => setFailReason(e.target.value)}
            className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2.5 text-xs"
          >
            <option>Customer unavailable at doorstep</option>
            <option>Incorrect or incomplete address</option>
            <option>Customer requested reschedule</option>
            <option>Phone unreachable</option>
          </select>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer"
          >
            Log Failed Attempt & Reschedule
          </button>
        </form>
      </Modal>
    </div>
  );
};

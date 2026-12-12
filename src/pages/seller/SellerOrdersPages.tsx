import React, { useState } from 'react';
import { CheckCircle2, KeyRound, Package, Store, Truck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import type { Order, OrderStatus } from '../../types';
import { formatDateTime, formatINR } from '../../utils/format';

const NEXT_DELIVERY_ACTION: Partial<Record<OrderStatus, { next: OrderStatus; label: string }>> = {
  Pending: { next: 'Confirmed', label: 'Confirm Order' },
  Confirmed: { next: 'Processing', label: 'Start Processing' },
  Processing: { next: 'Packed', label: 'Mark Packed' },
  Packed: { next: 'Dispatched', label: 'Dispatch with Rider' },
};

const NEXT_PICKUP_ACTION: Partial<Record<OrderStatus, { next: OrderStatus; label: string }>> = {
  Pending: { next: 'Confirmed', label: 'Confirm Order' },
  Confirmed: { next: 'Preparing', label: 'Start Preparing' },
  Preparing: { next: 'Ready for Pickup', label: 'Mark Ready for Pickup' },
};

interface SellerOrdersViewProps {
  mode: 'new' | 'delivery' | 'pickup';
}

export const SellerOrdersPage: React.FC<SellerOrdersViewProps> = ({ mode }) => {
  const { currentUser, orders, stores, updateOrderStatus, verifyPickupOrder, verifyDeliveryOtp } =
    useApp();
  const storeId = currentUser?.storeId || stores[0]?.id;

  const [verifyTarget, setVerifyTarget] = useState<Order | null>(null);
  const [enteredCode, setEnteredCode] = useState('');
  const [otpTarget, setOtpTarget] = useState<Order | null>(null);
  const [enteredOtp, setEnteredOtp] = useState('');

  const myOrders = orders.filter((o) => {
    if (o.storeId !== storeId) return false;
    if (mode === 'new') return o.status === 'Pending' || o.status === 'Confirmed';
    if (mode === 'delivery') return o.fulfilmentType === 'delivery';
    return o.fulfilmentType === 'pickup';
  });

  const handleVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyTarget) return;
    const ok = verifyPickupOrder(verifyTarget.id, enteredCode);
    if (ok) {
      setVerifyTarget(null);
      setEnteredCode('');
    }
  };

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpTarget) return;
    const ok = verifyDeliveryOtp(otpTarget.id, enteredOtp);
    if (ok) {
      setOtpTarget(null);
      setEnteredOtp('');
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0866E8] flex items-center justify-center">
            {mode === 'pickup' ? (
              <Store className="w-5 h-5 text-[#FF6B00]" />
            ) : mode === 'delivery' ? (
              <Truck className="w-5 h-5" />
            ) : (
              <Package className="w-5 h-5" />
            )}
          </div>
          <div>
            <h2 className="font-display font-bold text-lg text-[#10264A]">
              {mode === 'new'
                ? 'New & Incoming Orders'
                : mode === 'delivery'
                ? 'Home Delivery Orders'
                : 'Store Pickup Orders & Verification'}
            </h2>
            <p className="text-xs text-slate-500">
              {mode === 'pickup'
                ? 'Prepare items, share pickup code, and verify collection at counter.'
                : 'Advance orders step-by-step through fulfilment.'}
            </p>
          </div>
        </div>
        <span className="text-xs font-bold bg-slate-100 text-[#10264A] px-3 py-1.5 rounded-full">
          {myOrders.length} Orders
        </span>
      </div>

      {myOrders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-400 text-sm">
          No orders in this queue right now.
        </div>
      ) : (
        <div className="space-y-4">
          {myOrders.map((order) => {
            const action =
              order.fulfilmentType === 'pickup'
                ? NEXT_PICKUP_ACTION[order.status]
                : NEXT_DELIVERY_ACTION[order.status];

            return (
              <div
                key={order.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2.5">
                      <span className="font-bold text-sm text-[#10264A]">{order.id}</span>
                      <StatusBadge status={order.status} />
                      <span className="text-xs font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 capitalize">
                        {order.fulfilmentType === 'pickup' ? 'Store Pickup' : 'Home Delivery'}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500">
                      Customer: <strong>{order.customerName}</strong> ({order.customerPhone}) •{' '}
                      {formatDateTime(order.createdAt)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-display font-extrabold text-[#10264A]">
                      {formatINR(order.total)}
                    </div>
                    <div className="text-[11px] text-slate-400">{order.paymentMethod}</div>
                  </div>
                </div>

                {/* Items */}
                <div className="space-y-1.5 text-xs text-slate-700">
                  {order.items.map((item) => (
                    <div key={item.productId} className="flex justify-between">
                      <span>
                        {item.quantity} × {item.productName}{' '}
                        <span className="text-slate-400">({item.sku})</span>
                      </span>
                      <span className="font-semibold">{formatINR(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>

                {order.fulfilmentType === 'delivery' && order.shippingAddress && (
                  <div className="text-xs text-slate-500 bg-slate-50 p-3 rounded-xl">
                    <strong>Deliver to:</strong> {order.shippingAddress}
                  </div>
                )}

                {order.fulfilmentType === 'pickup' && order.pickupCode && (
                  <div className="flex flex-wrap items-center justify-between gap-3 bg-orange-50/70 border border-orange-200 rounded-xl p-3">
                    <div className="flex items-center gap-2 text-xs text-[#10264A]">
                      <KeyRound className="w-4 h-4 text-[#FF6B00]" />
                      <span>
                        Demo Pickup Code:{' '}
                        <strong className="font-mono text-sm tracking-wider text-[#FF6B00]">
                          {order.pickupCode}
                        </strong>
                      </span>
                    </div>
                    {order.pickupVerified && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                        <CheckCircle2 className="w-4 h-4" /> Collected & Verified
                      </span>
                    )}
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                  {action && (
                    <button
                      onClick={() => updateOrderStatus(order.id, action.next)}
                      className="px-4 py-2 rounded-xl bg-[#0866E8] hover:bg-[#0652BC] text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      {action.label}
                    </button>
                  )}

                  {order.fulfilmentType === 'delivery' &&
                    order.status === 'Dispatched' && (
                      <button
                        onClick={() => {
                          setOtpTarget(order);
                          setEnteredOtp(order.deliveryOtp || '');
                        }}
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        Verify Delivery OTP & Mark Delivered
                      </button>
                    )}

                  {order.fulfilmentType === 'pickup' &&
                    order.status === 'Ready for Pickup' && (
                      <button
                        onClick={() => {
                          setVerifyTarget(order);
                          setEnteredCode(order.pickupCode || '');
                        }}
                        className="px-4 py-2 rounded-xl bg-[#FF6B00] hover:bg-[#E85F00] text-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        Verify Pickup & Mark Collected
                      </button>
                    )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pickup Verification Modal */}
      <Modal
        open={!!verifyTarget}
        onClose={() => setVerifyTarget(null)}
        title="Simulate Pickup Code Verification"
      >
        {verifyTarget && (
          <form onSubmit={handleVerifySubmit} className="space-y-4">
            <p className="text-xs text-slate-600">
              Ask customer <strong>{verifyTarget.customerName}</strong> for their LocalMart pickup code to mark order <strong>{verifyTarget.id}</strong> as Collected.
            </p>
            <div className="bg-slate-50 p-3 rounded-xl text-xs text-slate-500">
              Demo hint: Expected code is{' '}
              <strong className="font-mono text-[#10264A]">{verifyTarget.pickupCode}</strong>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Enter Pickup Code
              </label>
              <input
                type="text"
                required
                value={enteredCode}
                onChange={(e) => setEnteredCode(e.target.value)}
                placeholder="LM-XXXX"
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-mono uppercase focus:outline-none focus:border-[#0866E8]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setVerifyTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
              >
                Verify & Mark Collected
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Delivery OTP Verification Modal */}
      <Modal
        open={!!otpTarget}
        onClose={() => setOtpTarget(null)}
        title="Verify Doorstep Delivery OTP"
      >
        {otpTarget && (
          <form onSubmit={handleOtpSubmit} className="space-y-4">
            <p className="text-xs text-slate-600">
              Confirm the 4-digit OTP shared by <strong>{otpTarget.customerName}</strong> at the doorstep to mark <strong>{otpTarget.id}</strong> as Delivered.
            </p>
            {otpTarget.deliveryOtp && (
              <div className="bg-blue-50 p-3 rounded-xl text-xs text-slate-600">
                Demo hint: Expected OTP is{' '}
                <strong className="font-mono text-[#0866E8]">{otpTarget.deliveryOtp}</strong>
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Enter 4-Digit Delivery OTP
              </label>
              <input
                type="text"
                required
                value={enteredOtp}
                onChange={(e) => setEnteredOtp(e.target.value)}
                placeholder="4-digit PIN"
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-mono focus:outline-none focus:border-[#0866E8]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setOtpTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
              >
                Confirm Delivered
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};

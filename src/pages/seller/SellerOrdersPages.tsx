import React, { useState } from 'react';
import {
  Bike,
  CheckCircle2,
  ClipboardList,
  Eye,
  KeyRound,
  Package,
  RefreshCw,
  Store,
  Truck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import type { Order, OrderStatus } from '../../types';
import { formatDateTime, formatINR } from '../../utils/format';

const NEXT_DELIVERY_ACTION: Partial<Record<OrderStatus, { next: OrderStatus; label: string }>> = {
  Pending: { next: 'Confirmed', label: 'Accept Order' },
  Confirmed: { next: 'Processing', label: 'Start Picking / Processing' },
  Processing: { next: 'Packed', label: 'Mark Packed & Ready' },
  Packed: { next: 'Dispatched', label: 'Handover & Dispatch Rider' },
};

const NEXT_PICKUP_ACTION: Partial<Record<OrderStatus, { next: OrderStatus; label: string }>> = {
  Pending: { next: 'Confirmed', label: 'Accept Order' },
  Confirmed: { next: 'Preparing', label: 'Start Preparing' },
  Preparing: { next: 'Ready for Pickup', label: 'Mark Ready for Pickup' },
};

const ORDER_TABS = [
  'All',
  'New',
  'Accepted',
  'Processing',
  'Packed',
  'Ready for Pickup',
  'Shipped',
  'Delivered',
  'Cancelled',
] as const;

interface SellerOrdersViewProps {
  mode: 'new' | 'delivery' | 'pickup';
}

export const SellerOrdersPage: React.FC<SellerOrdersViewProps> = ({ mode }) => {
  const {
    currentUser,
    orders,
    stores,
    updateOrderStatus,
    verifyPickupOrder,
    verifyDeliveryOtp,
    showToast,
  } = useApp();
  const storeId = currentUser?.storeId || stores[0]?.id;

  const [tab, setTab] = useState<(typeof ORDER_TABS)[number]>(mode === 'new' ? 'All' : 'All');
  const [detailOrder, setDetailOrder] = useState<Order | null>(null);
  const [pickedItems, setPickedItems] = useState<Record<string, boolean>>({});
  const [subNote, setSubNote] = useState('');

  const [verifyTarget, setVerifyTarget] = useState<Order | null>(null);
  const [enteredCode, setEnteredCode] = useState('');
  const [otpTarget, setOtpTarget] = useState<Order | null>(null);
  const [enteredOtp, setEnteredOtp] = useState('');

  const myOrders = orders.filter((o) => {
    if (o.storeId !== storeId) return false;
    if (mode === 'delivery' && o.fulfilmentType !== 'delivery') return false;
    if (mode === 'pickup' && o.fulfilmentType !== 'pickup') return false;

    if (tab === 'All') return true;
    if (tab === 'New') return o.status === 'Pending';
    if (tab === 'Accepted') return o.status === 'Confirmed';
    if (tab === 'Processing') return o.status === 'Processing' || o.status === 'Preparing';
    if (tab === 'Packed') return o.status === 'Packed';
    if (tab === 'Ready for Pickup') return o.status === 'Ready for Pickup';
    if (tab === 'Shipped') return o.status === 'Dispatched';
    if (tab === 'Delivered') return o.status === 'Delivered' || o.status === 'Collected';
    if (tab === 'Cancelled') return o.status === 'Cancelled';
    return true;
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
      <div className="bg-white rounded-2xl border border-[#E4EBE6] p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#168A55] flex items-center justify-center">
            {mode === 'pickup' ? (
              <Store className="w-5 h-5 text-[#FF9F1C]" />
            ) : mode === 'delivery' ? (
              <Truck className="w-5 h-5" />
            ) : (
              <Package className="w-5 h-5" />
            )}
          </div>
          <div>
            <h2 className="font-display font-bold text-lg text-[#172B4D]">
              {mode === 'new'
                ? 'Order & Fulfilment Management'
                : mode === 'delivery'
                ? 'Home Delivery & Rider Handover'
                : 'Store Pickup Orders & Verification'}
            </h2>
            <p className="text-xs text-[#66756D]">
              Accept orders, pick items, request substitutions, and verify OTP/pickup codes with transition guards.
            </p>
          </div>
        </div>
        <span className="text-xs font-bold bg-[#F7F9F7] border border-[#E4EBE6] text-[#172B4D] px-3 py-1.5 rounded-full">
          {myOrders.length} Orders
        </span>
      </div>

      {/* Order Status Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {ORDER_TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
              tab === t
                ? 'bg-[#168A55] text-white border-[#168A55]'
                : 'bg-white text-[#66756D] border-[#E4EBE6] hover:border-[#168A55]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {myOrders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E4EBE6] p-12 text-center text-[#66756D] text-sm">
          No orders in this status tab right now.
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
                className="bg-white rounded-2xl border border-[#E4EBE6] p-5 space-y-4 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2.5">
                      <span className="font-bold text-sm text-[#172B4D]">{order.id}</span>
                      <StatusBadge status={order.status} />
                      <span className="text-xs font-medium px-2 py-0.5 rounded-md bg-[#F7F9F7] border border-[#E4EBE6] text-[#263A32] capitalize">
                        {order.fulfilmentType === 'pickup' ? 'Store Pickup' : 'Home Delivery'}
                      </span>
                    </div>
                    <div className="text-xs text-[#66756D]">
                      Customer: <strong>{order.customerName}</strong> ({order.customerPhone}) •{' '}
                      {formatDateTime(order.createdAt)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-display font-extrabold text-[#172B4D]">
                      {formatINR(order.total)}
                    </div>
                    <div className="text-[11px] text-[#66756D]">{order.paymentMethod}</div>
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

                {order.deliveryPartner && order.fulfilmentType === 'delivery' && (
                  <div className="text-xs text-[#263A32] bg-[#F7F9F7] border border-[#E4EBE6] p-3 rounded-xl flex flex-wrap items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5">
                      <Bike className="w-4 h-4 text-[#168A55]" />
                      Assigned Rider: <strong>{order.deliveryPartner.name}</strong> ({order.deliveryPartner.vehicle})
                    </span>
                    <span className="text-[#66756D]">{order.deliverySlot || 'Standard Delivery'}</span>
                  </div>
                )}

                {order.fulfilmentType === 'pickup' && order.pickupCode && (
                  <div className="flex flex-wrap items-center justify-between gap-3 bg-amber-50/70 border border-amber-200 rounded-xl p-3">
                    <div className="flex items-center gap-2 text-xs text-[#172B4D]">
                      <KeyRound className="w-4 h-4 text-[#FF9F1C]" />
                      <span>
                        Demo Pickup Code:{' '}
                        <strong className="font-mono text-sm tracking-wider text-[#D97706]">
                          {order.pickupCode}
                        </strong>
                      </span>
                    </div>
                    {order.pickupVerified && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#15803D]">
                        <CheckCircle2 className="w-4 h-4" /> Collected & Verified
                      </span>
                    )}
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    onClick={() => setDetailOrder(order)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E4EBE6] text-xs font-semibold text-[#172B4D] hover:bg-slate-50 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5 text-[#168A55]" /> Fulfilment & Picking Details
                  </button>

                  <div className="flex flex-wrap gap-2">
                    {action && (
                      <button
                        onClick={() => updateOrderStatus(order.id, action.next)}
                        className="px-4 py-2 rounded-xl bg-[#168A55] hover:bg-[#116B45] text-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        {action.label}
                      </button>
                    )}

                    {order.fulfilmentType === 'delivery' && order.status === 'Dispatched' && (
                      <button
                        onClick={() => {
                          setOtpTarget(order);
                          setEnteredOtp(order.deliveryOtp || '');
                        }}
                        className="px-4 py-2 rounded-xl bg-[#15803D] hover:bg-[#116B45] text-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        Verify Delivery OTP & Mark Delivered
                      </button>
                    )}

                    {order.fulfilmentType === 'pickup' && order.status === 'Ready for Pickup' && (
                      <button
                        onClick={() => {
                          setVerifyTarget(order);
                          setEnteredCode(order.pickupCode || '');
                        }}
                        className="px-4 py-2 rounded-xl bg-[#FF9F1C] hover:bg-[#E58C12] text-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        Verify Pickup & Mark Collected
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Order Detail & Fulfilment Picking Modal */}
      <Modal
        open={!!detailOrder}
        onClose={() => setDetailOrder(null)}
        title={detailOrder ? `Order ${detailOrder.id} — Fulfilment Workspace` : 'Order Details'}
        maxWidth="max-w-2xl"
      >
        {detailOrder && (
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <div className="font-bold text-sm text-[#172B4D]">{detailOrder.customerName}</div>
                <div className="text-[#66756D]">
                  {detailOrder.shippingAddress || 'Store Counter Pickup'}
                </div>
              </div>
              <StatusBadge status={detailOrder.status} size="md" />
            </div>

            {/* Item Picking Checklist */}
            <div className="space-y-2">
              <div className="font-bold text-[#172B4D] flex items-center gap-1.5">
                <ClipboardList className="w-4 h-4 text-[#168A55]" /> Item Picking & Stock Validation
              </div>
              {detailOrder.items.map((item) => {
                const key = `${detailOrder.id}-${item.productId}`;
                return (
                  <label
                    key={item.productId}
                    className="flex items-center justify-between p-3 rounded-xl bg-[#F7F9F7] border border-[#E4EBE6] cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={!!pickedItems[key]}
                        onChange={(e) =>
                          setPickedItems((prev) => ({ ...prev, [key]: e.target.checked }))
                        }
                        className="accent-[#168A55]"
                      />
                      <span>
                        <strong>{item.quantity}×</strong> {item.productName} ({item.sku})
                      </span>
                    </span>
                    <span className="text-[#15803D] font-semibold">In Stock</span>
                  </label>
                );
              })}
            </div>

            {/* Substitution Request */}
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
              <div className="font-bold text-[#172B4D] flex items-center gap-1.5">
                <RefreshCw className="w-3.5 h-3.5 text-[#D97706]" /> Product Substitution Request (Optional)
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={subNote}
                  onChange={(e) => setSubNote(e.target.value)}
                  placeholder="Suggest alternate brand/pack size to customer..."
                  className="flex-1 border border-[#E4EBE6] bg-white rounded-xl px-3 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!subNote.trim()) return;
                    showToast(`Substitution request sent to ${detailOrder.customerName} (Demo)`);
                    setSubNote('');
                  }}
                  className="px-3 py-1.5 rounded-xl bg-[#FF9F1C] text-white font-semibold cursor-pointer"
                >
                  Notify Customer
                </button>
              </div>
            </div>

            {/* Timeline */}
            <div className="space-y-1.5">
              <div className="font-bold text-[#172B4D]">Order Timeline</div>
              {detailOrder.timeline.map((ev, i) => (
                <div key={i} className="flex justify-between text-[11px] text-[#66756D]">
                  <span>
                    <strong className="text-[#263A32]">{ev.status}:</strong> {ev.note}
                  </span>
                  <span>{formatDateTime(ev.timestamp)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>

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
            <div className="bg-[#F7F9F7] p-3 rounded-xl text-xs text-slate-500">
              Demo hint: Expected code is{' '}
              <strong className="font-mono text-[#172B4D]">{verifyTarget.pickupCode}</strong>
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
                className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2.5 text-sm font-mono uppercase focus:outline-none focus:border-[#168A55]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setVerifyTarget(null)}
                className="px-4 py-2 rounded-xl border border-[#E4EBE6] text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#15803D] hover:bg-[#116B45] text-white text-xs font-semibold cursor-pointer"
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
              <div className="bg-emerald-50 p-3 rounded-xl text-xs text-slate-600">
                Demo hint: Expected OTP is{' '}
                <strong className="font-mono text-[#168A55]">{otpTarget.deliveryOtp}</strong>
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
                className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2.5 text-sm font-mono focus:outline-none focus:border-[#168A55]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setOtpTarget(null)}
                className="px-4 py-2 rounded-xl border border-[#E4EBE6] text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#15803D] hover:bg-[#116B45] text-white text-xs font-semibold cursor-pointer"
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

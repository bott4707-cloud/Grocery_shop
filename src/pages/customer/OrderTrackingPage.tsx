import React from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bike,
  CheckCircle2,
  Clock,
  KeyRound,
  MapPin,
  Navigation,
  Phone,
  ShieldCheck,
  Star,
  Store,
  Truck,
  Zap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DELIVERY_STEPS, OrderTimeline } from '../../components/common/OrderTimeline';
import { StatusBadge } from '../../components/common/StatusBadge';
import { VALMO_12_STEPS, mockTrackingService } from '../../services/mockServices';
import { formatDateTime, formatINR, makeSvgFallback } from '../../utils/format';

export const OrderTrackingPage: React.FC = () => {
  const { id } = useParams();
  const { orders, stores, currentUser, updateOrderStatus, showToast } = useApp();

  const order = orders.find((o) => o.id === id);
  const { advanceShipmentStage } = useApp();

  if (!order) {
    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 py-16 text-center space-y-3">
        <h1 className="text-2xl font-display font-bold text-[#172B4D]">Order not found</h1>
        <Link to="/orders" className="text-sm font-semibold text-[#168A55] hover:underline">
          ← Back to My Orders
        </Link>
      </div>
    );
  }

  const hasAccess =
    !!currentUser &&
    (currentUser.role === 'admin' ||
      (currentUser.role === 'customer' && order.customerId === currentUser.id) ||
      (currentUser.role === 'seller' && order.storeId === currentUser.storeId) ||
      (currentUser.role === 'restaurant' && order.storeId === currentUser.restaurantId) ||
      currentUser.role === 'delivery');

  if (!hasAccess) {
    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 py-16 text-center space-y-3">
        <h1 className="text-2xl font-display font-bold text-[#172B4D]">
          Access Restricted
        </h1>
        <p className="text-sm text-[#66756D]">
          This order belongs to another account. Please sign in with the account that placed or fulfils it.
        </p>
        <Link to="/orders" className="inline-block px-5 py-2.5 rounded-xl bg-[#168A55] text-white text-xs font-semibold">
          Go to My Orders
        </Link>
      </div>
    );
  }

  const store = stores.find((s) => s.id === order.storeId);
  const shipmentIdx = mockTrackingService.getStageIndex(order);
  const progressPct = Math.round(((shipmentIdx + 1) / VALMO_12_STEPS.length) * 100);
  const isDelivered = order.status === 'Delivered' || shipmentIdx >= 11;

  const currentStepIdx = DELIVERY_STEPS.indexOf(order.status);
  const nextDeliveryStatus =
    order.fulfilmentType === 'delivery' &&
    currentStepIdx >= 0 &&
    currentStepIdx < DELIVERY_STEPS.length - 1
      ? DELIVERY_STEPS[currentStepIdx + 1]
      : null;

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/orders"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#168A55] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> Back to My Orders
        </Link>

        {nextDeliveryStatus && (
          <button
            onClick={() =>
              updateOrderStatus(
                order.id,
                nextDeliveryStatus,
                `Live simulation: Order moved to ${nextDeliveryStatus}`
              )
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#168A55] hover:bg-[#116B45] text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5 text-amber-300" />
            Simulate Next Step ({nextDeliveryStatus})
          </button>
        )}
      </div>

      {/* Blinkit / Amazon / Flipkart Live Delivery Hero */}
      {order.fulfilmentType === 'delivery' && (
        <div className="grid lg:grid-cols-12 gap-6">
          {/* Live Route Map */}
          <div className="lg:col-span-8 bg-white rounded-3xl border border-[#E4EBE6] overflow-hidden shadow-xs">
            <div className="bg-gradient-to-r from-[#172B4D] to-[#168A55] text-white px-6 py-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
                  {isDelivered ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-300" />
                  ) : (
                    <Navigation className="w-5 h-5 text-[#FF9F1C]" />
                  )}
                </div>
                <div>
                  <div className="text-xs text-sky-200 font-semibold uppercase tracking-wider">
                    {order.deliverySlot || 'Local Delivery'}
                  </div>
                  <div className="text-lg sm:text-xl font-display font-extrabold">
                    {isDelivered
                      ? 'Delivered to Your Doorstep'
                      : order.status === 'Dispatched'
                      ? `Arriving in ${order.deliveryPartner?.etaMinutes || 12} mins`
                      : `Order ${order.status} • Live Tracking`}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-full bg-amber-400/20 text-amber-200 text-[10px] font-bold">
                  Simulated Map (Not Real GPS)
                </span>
                <span className="px-3 py-1 rounded-full bg-white/15 text-xs font-bold">
                  {order.shipmentTrackingId || `TRK-${order.id.slice(-4)}`}
                </span>
              </div>
            </div>

            {/* Interactive SVG Neighborhood Map */}
            <div className="relative bg-[#EEF4FA] h-56 sm:h-64 w-full overflow-hidden p-5 flex flex-col justify-between">
              {/* Subtle Street Grid Background */}
              <svg
                className="absolute inset-0 w-full h-full opacity-50"
                viewBox="0 0 800 260"
                preserveAspectRatio="none"
              >
                <defs>
                  <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                    <path
                      d="M 40 0 L 0 0 0 40"
                      fill="none"
                      stroke="#CBD5E1"
                      strokeWidth="1"
                    />
                  </pattern>
                </defs>
                <rect width="800" height="260" fill="url(#grid)" />
                {/* Route Line */}
                <path
                  d="M 80 180 Q 250 70, 420 140 T 720 90"
                  fill="none"
                  stroke="#CBD5E1"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray="10 8"
                />
                <path
                  d="M 80 180 Q 250 70, 420 140 T 720 90"
                  fill="none"
                  stroke="#168A55"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray="800"
                  strokeDashoffset={800 - (800 * progressPct) / 100}
                />
              </svg>

              {/* Map Pins */}
              <div className="relative z-10 flex items-center justify-between text-xs">
                <div className="bg-white/95 backdrop-blur-xs px-3 py-1.5 rounded-xl border border-[#E4EBE6] shadow-xs flex items-center gap-1.5 font-semibold text-[#172B4D]">
                  <Store className="w-3.5 h-3.5 text-[#168A55]" />
                  <span>{order.storeName}</span>
                </div>
                <div className="bg-white/95 backdrop-blur-xs px-3 py-1.5 rounded-xl border border-[#E4EBE6] shadow-xs flex items-center gap-1.5 font-semibold text-[#172B4D]">
                  <MapPin className="w-3.5 h-3.5 text-[#FF9F1C]" />
                  <span>Your Location</span>
                </div>
              </div>

              {/* Animated Rider Indicator Bar */}
              <div className="relative z-10 mt-auto bg-white/95 backdrop-blur-xs rounded-2xl border border-[#E4EBE6] p-3.5 shadow-sm">
                <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 mb-2">
                  <span>Shop Hub</span>
                  <span className="text-[#168A55]">{progressPct}% Route Complete</span>
                  <span>Doorstep</span>
                </div>
                <div className="relative h-2.5 bg-slate-200 rounded-full overflow-visible">
                  <div
                    className="h-full bg-gradient-to-r from-[#168A55] to-emerald-500 rounded-full transition-all duration-500"
                    style={{ width: `${progressPct}%` }}
                  />
                  <div
                    className="absolute -top-3 -translate-x-1/2 w-8 h-8 rounded-full bg-[#FF9F1C] text-white border-2 border-white shadow-md flex items-center justify-center transition-all duration-500"
                    style={{ left: `${progressPct}%` }}
                    title="Delivery Rider"
                  >
                    <Bike className="w-4 h-4" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Rider & Delivery OTP Card */}
          <div className="lg:col-span-4 space-y-4">
            {order.deliveryPartner && (
              <div className="bg-white rounded-3xl border border-[#E4EBE6] p-5 space-y-4 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Delivery Partner
                  </span>
                  <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 text-xs font-bold px-2 py-0.5 rounded-full">
                    <Star className="w-3 h-3 fill-current" /> {order.deliveryPartner.rating}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-[#168A55] flex items-center justify-center font-display font-bold text-lg shrink-0">
                    {order.deliveryPartner.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')}
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-[#172B4D]">
                      {order.deliveryPartner.name}
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      {order.deliveryPartner.vehicle}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    showToast(
                      `Simulated call to rider ${order.deliveryPartner?.name} (${order.deliveryPartner?.phone})`,
                      'info'
                    )
                  }
                  className="w-full py-2.5 rounded-xl border border-[#E4EBE6] hover:border-[#168A55] text-xs font-semibold text-[#172B4D] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Phone className="w-3.5 h-3.5 text-[#168A55]" /> Call Rider (Demo)
                </button>
              </div>
            )}

            {/* 4-Digit Delivery OTP (Flipkart / Amazon Open-Box Style) */}
            {order.deliveryOtp && (
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-3xl border border-emerald-200 p-5 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#168A55]">
                  <ShieldCheck className="w-4 h-4" /> Doorstep Delivery OTP
                </div>
                <p className="text-xs text-slate-600">
                  Share this 4-digit PIN with your rider only after receiving your package.
                </p>
                <div className="bg-white border-2 border-dashed border-[#168A55] rounded-xl py-2.5 text-center font-display font-extrabold text-2xl tracking-[0.35em] text-[#172B4D]">
                  {order.deliveryOtp}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Order Details & Timeline Card */}
      <div className="bg-white rounded-3xl border border-[#E4EBE6] p-6 sm:p-8 space-y-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-display font-bold text-[#172B4D]">{order.id}</h1>
              <StatusBadge status={order.status} size="md" />
            </div>
            <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              Placed on {formatDateTime(order.createdAt)} • {order.estimatedTime}
            </p>
          </div>

          <div className="text-right">
            <div className="text-xs text-slate-400">Order Total</div>
            <div className="text-2xl font-display font-extrabold text-[#172B4D]">
              {formatINR(order.total)}
            </div>
            <div className="text-xs text-slate-500">{order.paymentMethod}</div>
          </div>
        </div>

        {/* Pickup Code Banner */}
        {order.fulfilmentType === 'pickup' && order.pickupCode && (
          <div className="bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#FF9F1C] text-white flex items-center justify-center shrink-0">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#FF9F1C]">
                  Store Pickup Verification Code (Demo)
                </div>
                <p className="text-xs text-slate-600 mt-0.5">
                  Show this code at {order.storeName} counter when collecting your order.
                </p>
              </div>
            </div>
            <div className="bg-white border-2 border-dashed border-[#FF9F1C] px-5 py-2.5 rounded-xl font-display font-extrabold text-xl tracking-widest text-[#172B4D]">
              {order.pickupCode}
            </div>
          </div>
        )}

        {/* Visual Timeline */}
        <OrderTimeline
          fulfilmentType={order.fulfilmentType}
          currentStatus={order.status}
          timeline={order.timeline}
        />

        {/* Valmo-Inspired 12-Step Shipment Timeline */}
        {order.fulfilmentType === 'delivery' && (
          <div className="bg-slate-50 rounded-2xl border border-[#E4EBE6] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display font-bold text-sm text-[#172B4D]">
                  Valmo-Inspired 12-Step Shipment Milestones
                </h3>
                <p className="text-[11px] text-slate-500">
                  Tracking ID: <strong>{order.shipmentTrackingId || `TRK-${order.id}`}</strong> • Simulated hub-to-doorstep tracking
                </p>
              </div>
              {!isDelivered && (
                <button
                  onClick={() => advanceShipmentStage(order.id)}
                  className="px-3.5 py-1.5 rounded-xl bg-[#172B4D] hover:bg-[#168A55] text-white text-xs font-semibold cursor-pointer"
                >
                  Advance Shipment Hub (+1)
                </button>
              )}
            </div>

            {order.failedReason && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
                <strong>Delivery Attempt Failed:</strong> {order.failedReason} •{' '}
                <strong>Rescheduled:</strong> {order.rescheduledSlot}
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {VALMO_12_STEPS.map((label, idx) => {
                const done = idx <= shipmentIdx;
                return (
                  <div
                    key={label}
                    className={`p-2.5 rounded-xl border text-[11px] leading-tight ${
                      done
                        ? 'bg-white border-[#168A55] text-[#172B4D] font-semibold shadow-2xs'
                        : 'bg-slate-100/70 border-[#E4EBE6] text-slate-400'
                    }`}
                  >
                    <div className="text-[10px] font-bold text-[#168A55] mb-0.5">
                      Step {idx + 1}
                    </div>
                    {label}
                  </div>
                );
              })}
            </div>

            {isDelivered && (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center justify-between">
                <span>
                  <strong>Proof of Delivery (Demo):</strong> Handed over with OTP verification to {order.customerName}.
                </span>
                <span className="font-bold">VERIFIED</span>
              </div>
            )}
          </div>
        )}

        {/* Store & Delivery Info + Items */}
        <div className="grid md:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
          <div className="space-y-3">
            <h3 className="font-bold text-sm text-[#172B4D] flex items-center gap-2">
              {order.fulfilmentType === 'pickup' ? (
                <>
                  <Store className="w-4 h-4 text-[#FF9F1C]" /> Pickup Store Location
                </>
              ) : (
                <>
                  <Truck className="w-4 h-4 text-[#168A55]" /> Delivery Details
                </>
              )}
            </h3>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs space-y-2">
              <div className="font-bold text-sm text-[#172B4D]">{order.storeName}</div>
              {order.fulfilmentType === 'pickup' ? (
                <div className="text-slate-600 flex items-start gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#FF9F1C] shrink-0 mt-0.5" />
                  <span>
                    {store?.address}, {store?.city} ({store?.openHours})
                  </span>
                </div>
              ) : (
                <>
                  <div className="text-slate-600 flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#168A55] shrink-0 mt-0.5" />
                    <span>{order.shippingAddress}</span>
                  </div>
                  {order.deliveryInstructions && (
                    <div className="text-slate-500">
                      <strong>Instructions:</strong> {order.deliveryInstructions}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="font-bold text-sm text-[#172B4D]">Items in Order</h3>
            <div className="space-y-2">
              {order.items.map((item) => (
                <div
                  key={item.productId}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={item.productImage || makeSvgFallback(item.productName)}
                      alt={item.productName}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = makeSvgFallback(
                          item.productName
                        );
                      }}
                      className="w-11 h-11 rounded-lg object-cover"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#172B4D] truncate">
                        {item.productName}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Qty: {item.quantity} • {item.sku}
                      </div>
                    </div>
                  </div>
                  <div className="text-xs font-bold text-[#172B4D] shrink-0">
                    {formatINR(item.price * item.quantity)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

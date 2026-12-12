import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, KeyRound, MapPin, Store, Truck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { OrderTimeline } from '../../components/common/OrderTimeline';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatDateTime, formatINR, makeSvgFallback } from '../../utils/format';

export const OrderTrackingPage: React.FC = () => {
  const { id } = useParams();
  const { orders, stores } = useApp();

  const order = orders.find((o) => o.id === id);

  if (!order) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-3">
        <h1 className="text-2xl font-display font-bold text-[#10264A]">Order not found</h1>
        <Link to="/orders" className="text-sm font-semibold text-[#0866E8] hover:underline">
          ← Back to My Orders
        </Link>
      </div>
    );
  }

  const store = stores.find((s) => s.id === order.storeId);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <Link
        to="/orders"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0866E8] hover:underline"
      >
        <ArrowLeft className="w-4 h-4" /> Back to My Orders
      </Link>

      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-display font-bold text-[#10264A]">{order.id}</h1>
              <StatusBadge status={order.status} size="md" />
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Placed on {formatDateTime(order.createdAt)} • {order.estimatedTime}
            </p>
          </div>

          <div className="text-right">
            <div className="text-xs text-slate-400">Order Total</div>
            <div className="text-2xl font-display font-extrabold text-[#10264A]">
              {formatINR(order.total)}
            </div>
            <div className="text-xs text-slate-500">{order.paymentMethod}</div>
          </div>
        </div>

        {/* Pickup Code Banner */}
        {order.fulfilmentType === 'pickup' && order.pickupCode && (
          <div className="bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#FF6B00] text-white flex items-center justify-center shrink-0">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#FF6B00]">
                  Store Pickup Verification Code (Demo)
                </div>
                <p className="text-xs text-slate-600 mt-0.5">
                  Show this code at {order.storeName} counter when collecting your order.
                </p>
              </div>
            </div>
            <div className="bg-white border-2 border-dashed border-[#FF6B00] px-5 py-2.5 rounded-xl font-display font-extrabold text-xl tracking-widest text-[#10264A]">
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

        {/* Store & Delivery Info + Items */}
        <div className="grid md:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
          <div className="space-y-3">
            <h3 className="font-bold text-sm text-[#10264A] flex items-center gap-2">
              {order.fulfilmentType === 'pickup' ? (
                <>
                  <Store className="w-4 h-4 text-[#FF6B00]" /> Pickup Store Location
                </>
              ) : (
                <>
                  <Truck className="w-4 h-4 text-[#0866E8]" /> Delivery Details
                </>
              )}
            </h3>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs space-y-1.5">
              <div className="font-bold text-sm text-[#10264A]">{order.storeName}</div>
              {order.fulfilmentType === 'pickup' ? (
                <div className="text-slate-600 flex items-start gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#FF6B00] shrink-0 mt-0.5" />
                  <span>
                    {store?.address}, {store?.city} ({store?.openHours})
                  </span>
                </div>
              ) : (
                <div className="text-slate-600 flex items-start gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#0866E8] shrink-0 mt-0.5" />
                  <span>{order.shippingAddress}</span>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="font-bold text-sm text-[#10264A]">Items in Order</h3>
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
                      <div className="text-xs font-bold text-[#10264A] truncate">
                        {item.productName}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Qty: {item.quantity} • {item.sku}
                      </div>
                    </div>
                  </div>
                  <div className="text-xs font-bold text-[#10264A] shrink-0">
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

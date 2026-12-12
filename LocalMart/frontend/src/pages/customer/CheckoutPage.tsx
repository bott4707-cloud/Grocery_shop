import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  CreditCard,
  MapPin,
  ShieldAlert,
  Store,
  Truck,
  Zap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { DeliverySpeed, FulfilmentType, Order } from '../../types';
import { formatINR } from '../../utils/format';

export const CheckoutPage: React.FC = () => {
  const { cart, stores, currentUser, settings, placeMultiStoreOrder } = useApp();
  const navigate = useNavigate();

  const grouped = useMemo(() => {
    const map = new Map<string, typeof cart>();
    cart.forEach((item) => {
      const list = map.get(item.product.storeId) || [];
      list.push(item);
      map.set(item.product.storeId, list);
    });
    return map;
  }, [cart]);

  const [fulfilmentByStore, setFulfilmentByStore] = useState<Record<string, FulfilmentType>>(() => {
    const init: Record<string, FulfilmentType> = {};
    grouped.forEach((_, storeId) => {
      init[storeId] = 'delivery';
    });
    return init;
  });
  const [deliverySpeedByStore, setDeliverySpeedByStore] = useState<Record<string, DeliverySpeed>>(() => {
    const init: Record<string, DeliverySpeed> = {};
    grouped.forEach((_, storeId) => {
      init[storeId] = 'express';
    });
    return init;
  });
  const [deliveryInstructions, setDeliveryInstructions] = useState('Hand it to me');

  const [shippingAddress, setShippingAddress] = useState(
    currentUser?.address || 'Flat 402, Palm Grove Apartments, Indiranagar, Bengaluru 560038'
  );
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [placedOrders, setPlacedOrders] = useState<Order[] | null>(null);

  const hasAnyDelivery = Array.from(grouped.keys()).some(
    (sid) => (fulfilmentByStore[sid] || 'delivery') === 'delivery'
  );

  const totals = useMemo(() => {
    let subtotal = 0;
    let deliveryFee = 0;
    grouped.forEach((items, storeId) => {
      const store = stores.find((s) => s.id === storeId);
      const storeSub = items.reduce((s, i) => s + i.product.sellingPrice * i.quantity, 0);
      subtotal += storeSub;
      const mode = fulfilmentByStore[storeId] || 'delivery';
      if (mode === 'delivery') {
        const speed = deliverySpeedByStore[storeId] || 'express';
        const baseFee =
          store && storeSub >= store.freeDeliveryAbove
            ? 0
            : store?.deliveryFee ?? settings.defaultDeliveryFee;
        const expressExtra = speed === 'express' ? 25 : 0;
        deliveryFee += baseFee + expressExtra;
      }
    });
    return { subtotal, deliveryFee, total: subtotal + deliveryFee };
  }, [grouped, stores, fulfilmentByStore, deliverySpeedByStore, settings.defaultDeliveryFee]);

  if (placedOrders) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 space-y-6">
        <div className="bg-white rounded-3xl border border-emerald-200 p-8 text-center space-y-4 shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <span className="inline-block text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-50 text-emerald-700">
            Demo Order Confirmed
          </span>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#172B4D]">
            Thank you for shopping local!
          </h1>
          <p className="text-sm text-slate-600">
            Created {placedOrders.length} order(s) across your selected neighborhood shops.
          </p>

          <div className="space-y-3 text-left pt-4">
            {placedOrders.map((ord) => (
              <div
                key={ord.id}
                className="p-4 rounded-2xl bg-slate-50 border border-[#E4EBE6] flex flex-wrap items-center justify-between gap-4"
              >
                <div>
                  <div className="font-bold text-sm text-[#172B4D]">
                    {ord.id} • {ord.storeName}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {ord.fulfilmentType === 'pickup'
                      ? `Store Pickup • Code: ${ord.pickupCode}`
                      : `Home Delivery • ${ord.estimatedTime}`}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-sm text-[#172B4D]">
                    {formatINR(ord.total)}
                  </span>
                  <Link
                    to={`/orders/${ord.id}/track`}
                    className="px-3.5 py-1.5 rounded-xl bg-[#168A55] text-white text-xs font-semibold hover:bg-[#116B45]"
                  >
                    Track Order
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 flex flex-wrap justify-center gap-3">
            <Link
              to="/orders"
              className="px-5 py-2.5 rounded-xl bg-[#172B4D] text-white text-sm font-semibold"
            >
              View All Orders
            </Link>
            <Link
              to="/"
              className="px-5 py-2.5 rounded-xl border border-[#E4EBE6] text-slate-700 text-sm font-semibold"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-display font-bold text-[#172B4D]">Nothing to checkout</h1>
        <Link
          to="/products"
          className="inline-block px-6 py-3 rounded-xl bg-[#168A55] text-white text-sm font-semibold"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const created = placeMultiStoreOrder({
      fulfilmentByStore,
      deliverySpeedByStore,
      deliveryInstructions,
      shippingAddress,
      paymentMethod,
    });
    setPlacedOrders(created);
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#172B4D]">
            Multi-Store Checkout
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Choose Home Delivery or Store Pickup independently for each local shop.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-800">
          <ShieldAlert className="w-4 h-4 text-[#FF9F1C]" />
          Simulated Checkout & Payment Demo — No real payment collected
        </div>
      </div>

      <form onSubmit={handlePlaceOrder} className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-5">
          {/* Per-Store Fulfilment Selection */}
          {Array.from(grouped.entries()).map(([storeId, items]) => {
            const store = stores.find((s) => s.id === storeId);
            const storeSub = items.reduce(
              (s, i) => s + i.product.sellingPrice * i.quantity,
              0
            );
            const selectedMode = fulfilmentByStore[storeId] || 'delivery';
            const delFee =
              store && storeSub >= store.freeDeliveryAbove
                ? 0
                : store?.deliveryFee ?? settings.defaultDeliveryFee;

            return (
              <div
                key={storeId}
                className="bg-white rounded-2xl border border-[#E4EBE6] p-5 space-y-4 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <Store className="w-4 h-4 text-[#168A55]" />
                    <span className="font-bold text-sm text-[#172B4D]">
                      {store?.name || items[0].product.storeName}
                    </span>
                    <span className="text-xs text-slate-400">({store?.city})</span>
                  </div>
                  <span className="text-sm font-bold text-[#172B4D]">
                    {formatINR(storeSub)}
                  </span>
                </div>

                {/* Items compact list */}
                <div className="space-y-1.5 text-xs text-slate-600">
                  {items.map((i) => (
                    <div key={i.product.id} className="flex justify-between">
                      <span>
                        {i.quantity} × {i.product.name}
                      </span>
                      <span className="font-semibold text-slate-800">
                        {formatINR(i.product.sellingPrice * i.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Fulfilment Radio Cards */}
                <div className="grid sm:grid-cols-2 gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      setFulfilmentByStore((prev) => ({ ...prev, [storeId]: 'delivery' }))
                    }
                    className={`p-3.5 rounded-xl border-2 text-left transition-all cursor-pointer ${
                      selectedMode === 'delivery'
                        ? 'border-[#168A55] bg-emerald-50/50'
                        : 'border-[#E4EBE6] hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-[#172B4D] flex items-center gap-1.5">
                        <Truck className="w-4 h-4 text-[#168A55]" /> Home Delivery
                      </span>
                      <span className="text-xs font-bold text-emerald-700">
                        {delFee === 0 ? 'FREE' : formatINR(delFee)}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Delivered to your doorstep • Free above ₹{store?.freeDeliveryAbove || 499}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setFulfilmentByStore((prev) => ({ ...prev, [storeId]: 'pickup' }))
                    }
                    className={`p-3.5 rounded-xl border-2 text-left transition-all cursor-pointer ${
                      selectedMode === 'pickup'
                        ? 'border-[#FF9F1C] bg-orange-50/50'
                        : 'border-[#E4EBE6] hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-[#172B4D] flex items-center gap-1.5">
                        <Zap className="w-4 h-4 text-[#FF9F1C]" /> Store Pickup
                      </span>
                      <span className="text-xs font-bold text-emerald-700">FREE</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Ready in {store?.pickupTime || '30 mins'} • {store?.address}
                    </p>
                  </button>
                </div>

                {/* Delivery Speed Tier (Blinkit / Flipkart / Amazon style) */}
                {selectedMode === 'delivery' && (
                  <div className="pt-2 space-y-2">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Select Delivery Speed
                    </div>
                    <div className="grid sm:grid-cols-3 gap-2.5">
                      {[
                        {
                          key: 'express' as DeliverySpeed,
                          title: '⚡ 15–20 Mins Express',
                          sub: 'Blinkit-style live rider (+₹25)',
                        },
                        {
                          key: 'same_day' as DeliverySpeed,
                          title: '🚚 Same-Day Slot',
                          sub: 'Today, 4 PM – 6 PM',
                        },
                        {
                          key: 'standard' as DeliverySpeed,
                          title: '📦 Standard Delivery',
                          sub: 'Tomorrow by 8 PM',
                        },
                      ].map((tier) => {
                        const activeSpeed = (deliverySpeedByStore[storeId] || 'express') === tier.key;
                        return (
                          <button
                            key={tier.key}
                            type="button"
                            onClick={() =>
                              setDeliverySpeedByStore((prev) => ({ ...prev, [storeId]: tier.key }))
                            }
                            className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                              activeSpeed
                                ? 'border-[#168A55] bg-emerald-50 text-[#172B4D]'
                                : 'border-[#E4EBE6] hover:border-slate-300 text-slate-700'
                            }`}
                          >
                            <div className="text-xs font-bold">{tier.title}</div>
                            <div className="text-[11px] text-slate-500 mt-0.5">{tier.sub}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {/* Delivery Address & Instructions */}
          {hasAnyDelivery && (
            <div className="bg-white rounded-2xl border border-[#E4EBE6] p-5 space-y-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2 font-bold text-sm text-[#172B4D]">
                  <MapPin className="w-4 h-4 text-[#168A55]" /> Delivery Address
                </div>
                <textarea
                  rows={2}
                  required
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#168A55]"
                />
              </div>

              <div className="space-y-2">
                <div className="text-xs font-bold text-[#172B4D]">
                  Delivery Instructions (Optional)
                </div>
                <div className="flex flex-wrap gap-2">
                  {[
                    'Hand it to me',
                    'Leave at door & ring bell once',
                    'Call on arrival',
                    'Leave with security guard',
                  ].map((inst) => (
                    <button
                      type="button"
                      key={inst}
                      onClick={() => setDeliveryInstructions(inst)}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-medium cursor-pointer ${
                        deliveryInstructions === inst
                          ? 'border-[#168A55] bg-emerald-50 text-[#168A55] font-semibold'
                          : 'border-[#E4EBE6] text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {inst}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Simulated Payment */}
          <div className="bg-white rounded-2xl border border-[#E4EBE6] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-sm text-[#172B4D]">
                <CreditCard className="w-4 h-4 text-[#168A55]" /> Payment Method (Demonstration)
              </div>
              <span className="text-[11px] text-slate-400">No real charges</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {['UPI', 'Card', 'COD', 'Pay at Store'].map((pm) => (
                <button
                  type="button"
                  key={pm}
                  onClick={() => setPaymentMethod(pm)}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-semibold cursor-pointer ${
                    paymentMethod === pm
                      ? 'border-[#168A55] bg-emerald-50 text-[#168A55]'
                      : 'border-[#E4EBE6] text-slate-600'
                  }`}
                >
                  {pm} (Demo)
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="lg:col-span-4">
          <div className="bg-white rounded-2xl border border-[#E4EBE6] p-6 space-y-4 sticky top-24 shadow-xs">
            <h2 className="font-display font-bold text-lg text-[#172B4D]">Checkout Summary</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Shops in Order</span>
                <span className="font-semibold">{grouped.size}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Items Subtotal</span>
                <span className="font-semibold">{formatINR(totals.subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Delivery Fees</span>
                <span className="font-semibold">
                  {totals.deliveryFee === 0 ? 'FREE' : formatINR(totals.deliveryFee)}
                </span>
              </div>
            </div>
            <div className="border-t border-slate-100 pt-3 flex justify-between items-center">
              <span className="font-bold text-[#172B4D]">Total Payable</span>
              <span className="text-2xl font-display font-extrabold text-[#172B4D]">
                {formatINR(totals.total)}
              </span>
            </div>
            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-[#168A55] hover:bg-[#116B45] text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              Place Demo Order(s)
            </button>
            <button
              type="button"
              onClick={() => navigate('/cart')}
              className="w-full py-2 text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              ← Back to Cart
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

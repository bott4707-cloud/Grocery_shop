import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, HelpCircle, Package, RotateCcw, Store, Truck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatDateTime, formatINR, makeSvgFallback } from '../../utils/format';

const ORDER_FILTERS = [
  'all',
  'active',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
  'returns',
  'food',
] as const;

export const OrdersPage: React.FC = () => {
  const { orders, products, currentUser, addToCart, cancelOrder, requestOrderReturn } = useApp();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<(typeof ORDER_FILTERS)[number]>('all');

  const customerOrders = orders.filter((o) =>
    currentUser && currentUser.role === 'customer' ? o.customerId === currentUser.id : true
  );

  const displayed = customerOrders.filter((o) => {
    if (filter === 'all') return true;
    if (filter === 'active') return !['Delivered', 'Collected', 'Cancelled'].includes(o.status);
    if (filter === 'processing') return ['Pending', 'Confirmed', 'Processing', 'Preparing', 'Packed'].includes(o.status);
    if (filter === 'shipped') return o.status === 'Dispatched' || o.status === 'Ready for Pickup';
    if (filter === 'delivered') return o.status === 'Delivered' || o.status === 'Collected';
    if (filter === 'cancelled') return o.status === 'Cancelled';
    if (filter === 'returns') return o.timeline.some((t) => t.status === 'Return Requested');
    if (filter === 'food') return o.orderType === 'food';
    return true;
  });

  const handleBuyAgain = (orderId: string) => {
    const ord = orders.find((o) => o.id === orderId);
    if (!ord) return;
    ord.items.forEach((item) => {
      const prod = products.find((p) => p.id === item.productId);
      if (prod) addToCart(prod, item.quantity);
    });
    navigate('/cart');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#172B4D]">
            My Orders
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Track live delivery progress or view your store pickup codes.
          </p>
        </div>

        <div className="flex flex-wrap bg-white border border-[#E4EBE6] rounded-xl p-1 gap-1">
          {ORDER_FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                filter === f ? 'bg-[#168A55] text-white' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {displayed.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E4EBE6] p-12 text-center space-y-3">
          <Package className="w-10 h-10 text-slate-300 mx-auto" />
          <div className="font-bold text-[#172B4D]">No orders found</div>
          <Link
            to="/products"
            className="inline-block px-5 py-2.5 rounded-xl bg-[#168A55] text-white text-sm font-semibold"
          >
            Explore LocalMart
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {displayed.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-2xl border border-[#E4EBE6] overflow-hidden shadow-xs"
            >
              <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <span className="font-bold text-[#172B4D]">{order.id}</span>
                  <span className="text-slate-400">•</span>
                  <span className="text-slate-600">{formatDateTime(order.createdAt)}</span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-[#E4EBE6] font-semibold text-slate-700">
                    {order.fulfilmentType === 'pickup' ? (
                      <>
                        <Store className="w-3 h-3 text-[#FF9F1C]" /> Store Pickup
                      </>
                    ) : (
                      <>
                        <Truck className="w-3 h-3 text-[#168A55]" /> Home Delivery
                      </>
                    )}
                  </span>
                </div>
                <StatusBadge status={order.status} />
              </div>

              <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#168A55]">{order.storeName}</div>
                  <div className="flex flex-wrap gap-3">
                    {order.items.map((item) => (
                      <div key={item.productId} className="flex items-center gap-2.5">
                        <img
                          src={item.productImage || makeSvgFallback(item.productName)}
                          alt={item.productName}
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src = makeSvgFallback(
                              item.productName
                            );
                          }}
                          className="w-12 h-12 rounded-xl object-cover bg-slate-100"
                        />
                        <div>
                          <div className="text-sm font-semibold text-[#172B4D] line-clamp-1">
                            {item.productName}
                          </div>
                          <div className="text-xs text-slate-500">
                            Qty: {item.quantity} × {formatINR(item.price)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                  <div className="text-right">
                    <div className="text-xs text-slate-400">Total</div>
                    <div className="text-lg font-display font-extrabold text-[#172B4D]">
                      {formatINR(order.total)}
                    </div>
                  </div>
                  {order.fulfilmentType === 'pickup' && order.pickupCode && (
                    <div className="px-3 py-1 rounded-lg bg-orange-50 border border-orange-200 text-xs font-bold text-[#FF9F1C]">
                      Code: {order.pickupCode}
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2">
                    {(order.status === 'Pending' || order.status === 'Confirmed') && (
                      <button
                        onClick={() => cancelOrder(order.id)}
                        className="px-3 py-2 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold cursor-pointer"
                      >
                        Cancel Order
                      </button>
                    )}
                    {order.status === 'Delivered' && (
                      <>
                        <button
                          onClick={() => handleBuyAgain(order.id)}
                          className="px-3 py-2 rounded-xl border border-[#E4EBE6] text-[#168A55] hover:bg-emerald-50 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" /> Buy Again
                        </button>
                        <button
                          onClick={() => requestOrderReturn(order.id, 'Customer requested demo return')}
                          className="px-3 py-2 rounded-xl border border-[#E4EBE6] text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                        >
                          Return / Refund
                        </button>
                      </>
                    )}
                    <Link
                      to="/support"
                      className="px-3 py-2 rounded-xl border border-[#E4EBE6] text-[#66756D] hover:text-[#172B4D] text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <HelpCircle className="w-3.5 h-3.5" /> Support
                    </Link>
                    <Link
                      to={`/orders/${order.id}/track`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#172B4D] hover:bg-[#168A55] text-white text-xs font-semibold transition-colors"
                    >
                      View / Track <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

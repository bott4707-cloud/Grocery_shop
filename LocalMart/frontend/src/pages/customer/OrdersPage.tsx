import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Package, Store, Truck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatDateTime, formatINR, makeSvgFallback } from '../../utils/format';

export const OrdersPage: React.FC = () => {
  const { orders, currentUser, cancelOrder, requestOrderReturn } = useApp();
  const [filter, setFilter] = useState<'all' | 'delivery' | 'pickup' | 'food' | 'cancelled'>('all');

  const customerOrders = orders.filter((o) =>
    currentUser && currentUser.role === 'customer' ? o.customerId === currentUser.id : true
  );

  const displayed = customerOrders.filter((o) => {
    if (filter === 'all') return true;
    if (filter === 'food') return o.orderType === 'food';
    if (filter === 'cancelled') return o.status === 'Cancelled';
    return o.fulfilmentType === filter;
  });

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#10264A]">
            My Orders
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Track live delivery progress or view your store pickup codes.
          </p>
        </div>

        <div className="flex flex-wrap bg-white border border-slate-200 rounded-xl p-1 gap-1">
          {(['all', 'delivery', 'pickup', 'food', 'cancelled'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                filter === f ? 'bg-[#0866E8] text-white' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {displayed.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
          <Package className="w-10 h-10 text-slate-300 mx-auto" />
          <div className="font-bold text-[#10264A]">No orders found</div>
          <Link
            to="/products"
            className="inline-block px-5 py-2.5 rounded-xl bg-[#0866E8] text-white text-sm font-semibold"
          >
            Explore LocalMart
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {displayed.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs"
            >
              <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <span className="font-bold text-[#10264A]">{order.id}</span>
                  <span className="text-slate-400">•</span>
                  <span className="text-slate-600">{formatDateTime(order.createdAt)}</span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-slate-200 font-semibold text-slate-700">
                    {order.fulfilmentType === 'pickup' ? (
                      <>
                        <Store className="w-3 h-3 text-[#FF6B00]" /> Store Pickup
                      </>
                    ) : (
                      <>
                        <Truck className="w-3 h-3 text-[#0866E8]" /> Home Delivery
                      </>
                    )}
                  </span>
                </div>
                <StatusBadge status={order.status} />
              </div>

              <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#0866E8]">{order.storeName}</div>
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
                          <div className="text-sm font-semibold text-[#10264A] line-clamp-1">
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
                    <div className="text-lg font-display font-extrabold text-[#10264A]">
                      {formatINR(order.total)}
                    </div>
                  </div>
                  {order.fulfilmentType === 'pickup' && order.pickupCode && (
                    <div className="px-3 py-1 rounded-lg bg-orange-50 border border-orange-200 text-xs font-bold text-[#FF6B00]">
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
                      <button
                        onClick={() => requestOrderReturn(order.id, 'Customer requested demo return')}
                        className="px-3 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                      >
                        Return / Refund
                      </button>
                    )}
                    <Link
                      to={`/orders/${order.id}/track`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#10264A] hover:bg-[#0866E8] text-white text-xs font-semibold transition-colors"
                    >
                      Track Order <ArrowRight className="w-3.5 h-3.5" />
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

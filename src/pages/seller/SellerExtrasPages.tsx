import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatINR } from '../../utils/format';

export const SellerInventoryPage: React.FC = () => {
  const { currentUser, products, stores, updateProduct } = useApp();
  const storeId = currentUser?.storeId || stores[0]?.id;
  const myProducts = products.filter((p) => p.storeId === storeId);

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200 p-5">
        <h2 className="font-display font-bold text-lg text-[#10264A]">Inventory & Stock Levels</h2>
        <p className="text-xs text-slate-500">
          Quickly restock items or adjust inventory quantities in real time.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
              <tr>
                <th className="px-5 py-3">Product</th>
                <th className="px-5 py-3">SKU</th>
                <th className="px-5 py-3">Current Stock</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Quick Restock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {myProducts.map((p) => (
                <tr key={p.id}>
                  <td className="px-5 py-3 font-semibold text-[#10264A]">{p.name}</td>
                  <td className="px-5 py-3 font-mono text-xs text-slate-500">{p.sku}</td>
                  <td className="px-5 py-3 font-bold">
                    <span className={p.stock <= 10 ? 'text-rose-600' : 'text-emerald-700'}>
                      {p.stock} units
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <StatusBadge status={p.status} />
                  </td>
                  <td className="px-5 py-3 text-right space-x-2">
                    <button
                      onClick={() =>
                        updateProduct(p.id, { stock: p.stock + 10, status: 'Active' })
                      }
                      className="px-3 py-1.5 rounded-lg bg-blue-50 text-[#0866E8] text-xs font-semibold hover:bg-blue-100 cursor-pointer"
                    >
                      +10 Stock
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

export const SellerAnalyticsPage: React.FC = () => {
  const { currentUser, orders, stores } = useApp();
  const storeId = currentUser?.storeId || stores[0]?.id;
  const myOrders = orders.filter((o) => o.storeId === storeId);

  const deliveryCount = myOrders.filter((o) => o.fulfilmentType === 'delivery').length;
  const pickupCount = myOrders.filter((o) => o.fulfilmentType === 'pickup').length;
  const revenue = myOrders.reduce((s, o) => s + o.total, 0);

  const chartData = [
    { month: 'Jul', delivery: 12400, pickup: 6200 },
    { month: 'Aug', delivery: 15800, pickup: 8100 },
    { month: 'Sep', delivery: 14200, pickup: 9400 },
    { month: 'Oct', delivery: 19500, pickup: 11200 },
    { month: 'Nov', delivery: 22100, pickup: 14800 },
    { month: 'Dec', delivery: 24800, pickup: 16900 },
  ];

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs text-slate-500">Tracked Shop Revenue</div>
          <div className="text-2xl font-display font-extrabold text-[#10264A] mt-1">
            {formatINR(revenue)}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs text-slate-500">Home Delivery Orders</div>
          <div className="text-2xl font-display font-extrabold text-[#0866E8] mt-1">
            {deliveryCount}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs text-slate-500">Store Pickup Orders</div>
          <div className="text-2xl font-display font-extrabold text-[#FF6B00] mt-1">
            {pickupCount}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <h3 className="font-display font-bold text-base text-[#10264A] mb-4">
          6-Month Fulfilment Revenue Split (₹)
        </h3>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="delivery" name="Home Delivery" fill="#0866E8" radius={[6, 6, 0, 0]} />
              <Bar dataKey="pickup" name="Store Pickup" fill="#FF6B00" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export const SellerProfilePage: React.FC = () => {
  const { currentUser, stores, updateStoreProfile } = useApp();
  const storeId = currentUser?.storeId || stores[0]?.id;
  const store = stores.find((s) => s.id === storeId) || stores[0];

  const [name, setName] = useState(store.name);
  const [phone, setPhone] = useState(store.phone);
  const [address, setAddress] = useState(store.address);
  const [description, setDescription] = useState(store.description);
  const [openHours, setOpenHours] = useState(store.openHours);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateStoreProfile(store.id, { name, phone, address, description, openHours });
  };

  return (
    <form
      onSubmit={handleSave}
      className="max-w-2xl bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xs"
    >
      <h2 className="font-display font-bold text-lg text-[#10264A]">Shop Profile</h2>
      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1">Shop Name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
        />
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Phone</label>
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Open Hours</label>
          <input
            type="text"
            value={openHours}
            onChange={(e) => setOpenHours(e.target.value)}
            className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
          />
        </div>
      </div>
      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1">Address</label>
        <input
          type="text"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
        />
      </div>
      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1">Description</label>
        <textarea
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
        />
      </div>
      <button
        type="submit"
        className="px-6 py-2.5 rounded-xl bg-[#0866E8] hover:bg-[#0652BC] text-white text-sm font-semibold cursor-pointer"
      >
        Save Shop Profile
      </button>
    </form>
  );
};

export const SellerSettingsPage: React.FC = () => {
  const { currentUser, stores, updateStoreProfile } = useApp();
  const storeId = currentUser?.storeId || stores[0]?.id;
  const store = stores.find((s) => s.id === storeId) || stores[0];

  const [deliveryAvailable, setDeliveryAvailable] = useState(store.deliveryAvailable);
  const [pickupAvailable, setPickupAvailable] = useState(store.pickupAvailable);
  const [deliveryFee, setDeliveryFee] = useState(store.deliveryFee);
  const [freeDeliveryAbove, setFreeDeliveryAbove] = useState(store.freeDeliveryAbove);
  const [pickupTime, setPickupTime] = useState(store.pickupTime);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateStoreProfile(store.id, {
      deliveryAvailable,
      pickupAvailable,
      deliveryFee: Number(deliveryFee),
      freeDeliveryAbove: Number(freeDeliveryAbove),
      pickupTime,
    });
  };

  return (
    <form
      onSubmit={handleSave}
      className="max-w-2xl bg-white rounded-2xl border border-slate-200 p-6 space-y-5 shadow-xs"
    >
      <h2 className="font-display font-bold text-lg text-[#10264A]">
        Fulfilment & Shop Settings
      </h2>
      <div className="space-y-2">
        <label className="flex items-center gap-2.5 text-sm font-medium cursor-pointer">
          <input
            type="checkbox"
            checked={deliveryAvailable}
            onChange={(e) => setDeliveryAvailable(e.target.checked)}
            className="accent-[#0866E8]"
          />
          Enable Local Home Delivery
        </label>
        <label className="flex items-center gap-2.5 text-sm font-medium cursor-pointer">
          <input
            type="checkbox"
            checked={pickupAvailable}
            onChange={(e) => setPickupAvailable(e.target.checked)}
            className="accent-[#FF6B00]"
          />
          Enable Store Pickup Counter
        </label>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Delivery Fee (₹)
          </label>
          <input
            type="number"
            value={deliveryFee}
            onChange={(e) => setDeliveryFee(Number(e.target.value))}
            className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Free Delivery Above (₹)
          </label>
          <input
            type="number"
            value={freeDeliveryAbove}
            onChange={(e) => setFreeDeliveryAbove(Number(e.target.value))}
            className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Est. Pickup Ready Time
          </label>
          <input
            type="text"
            value={pickupTime}
            onChange={(e) => setPickupTime(e.target.value)}
            className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
          />
        </div>
      </div>

      <button
        type="submit"
        className="px-6 py-2.5 rounded-xl bg-[#0866E8] hover:bg-[#0652BC] text-white text-sm font-semibold cursor-pointer"
      >
        Save Settings
      </button>
    </form>
  );
};

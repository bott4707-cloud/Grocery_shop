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
import { Barcode, MapPin, PackageCheck, RefreshCw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { INITIAL_STOCK_MOVEMENTS } from '../../data/mockSellerData';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatINR } from '../../utils/format';

export const SellerInventoryPage: React.FC = () => {
  const { currentUser, products, stores, updateProduct, showToast } = useApp();
  const storeId = currentUser?.storeId || stores[0]?.id;
  const myProducts = products.filter((p) => p.storeId === storeId);

  const [invTab, setInvTab] = useState<'all' | 'grocery' | 'general' | 'low'>('all');
  const [locationFilter, setLocationFilter] = useState('All Locations');
  const [barcodeInput, setBarcodeInput] = useState('');
  const [movements, setMovements] = useState(INITIAL_STOCK_MOVEMENTS);

  const filtered = myProducts.filter((p) => {
    const isGrocery =
      p.category === 'Groceries & Fresh' || p.category === 'Artisan Bakery & Sweets';
    if (invTab === 'grocery' && !isGrocery) return false;
    if (invTab === 'general' && isGrocery) return false;
    if (invTab === 'low' && p.stock > 10) return false;
    return true;
  });

  const handleBarcodeScan = (e: React.FormEvent) => {
    e.preventDefault();
    const match = myProducts.find(
      (p) => p.sku.toLowerCase() === barcodeInput.trim().toLowerCase()
    );
    if (!match) {
      showToast(`No SKU matching "${barcodeInput}" in this store`, 'warning');
      return;
    }
    updateProduct(match.id, { stock: match.stock + 5, status: 'Active' });
    setMovements((prev) => [
      {
        id: `MOV-${Date.now()}`,
        sku: match.sku,
        productName: match.name,
        location: locationFilter === 'All Locations' ? 'Main Store' : locationFilter,
        change: '+5',
        reason: 'Barcode Scan Quick Restock',
        timestamp: new Date().toLocaleString('en-IN'),
      },
      ...prev,
    ]);
    setBarcodeInput('');
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-[#E4EBE6] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-lg text-[#172B4D]">
            Multi-Location Inventory & Batch Control
          </h2>
          <p className="text-xs text-[#66756D]">
            Track available, reserved, and damaged stock across Grocery (Batch/Expiry) and General Merchandise.
          </p>
        </div>

        {/* Barcode Scanner UI */}
        <form onSubmit={handleBarcodeScan} className="flex items-center gap-2">
          <div className="relative">
            <Barcode className="w-4 h-4 text-[#168A55] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={barcodeInput}
              onChange={(e) => setBarcodeInput(e.target.value)}
              placeholder="Scan / Enter SKU (+5 stock)"
              className="border border-[#E4EBE6] rounded-xl pl-9 pr-3 py-2 text-xs font-mono w-52 focus:outline-none focus:border-[#168A55]"
            />
          </div>
          <button
            type="submit"
            className="px-3.5 py-2 rounded-xl bg-[#168A55] text-white text-xs font-semibold cursor-pointer"
          >
            Scan
          </button>
        </form>
      </div>

      {/* Tabs & Location Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5 bg-white border border-[#E4EBE6] rounded-xl p-1">
          {(
            [
              { key: 'all', label: 'All Stock' },
              { key: 'grocery', label: 'Grocery (Batch & Expiry)' },
              { key: 'general', label: 'General Merchandise' },
              { key: 'low', label: 'Low / Out of Stock' },
            ] as const
          ).map((t) => (
            <button
              key={t.key}
              onClick={() => setInvTab(t.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                invTab === t.key ? 'bg-[#168A55] text-white' : 'text-[#66756D] hover:bg-slate-50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 bg-white border border-[#E4EBE6] rounded-xl px-3 py-1.5 text-xs">
          <MapPin className="w-3.5 h-3.5 text-[#FF9F1C]" />
          <select
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            className="bg-transparent font-semibold text-[#172B4D] focus:outline-none"
          >
            <option>All Locations</option>
            <option>Indiranagar Main Store</option>
            <option>Indiranagar Cold Room</option>
            <option>SP Road Hub</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#E4EBE6] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 text-[#66756D] text-xs uppercase">
              <tr>
                <th className="px-5 py-3">Product & SKU</th>
                <th className="px-5 py-3">Available</th>
                <th className="px-5 py-3">Reserved</th>
                <th className="px-5 py-3">Damaged</th>
                <th className="px-5 py-3">Batch / Expiry</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Restock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((p, idx) => {
                const reserved = p.stock > 5 ? 2 : 0;
                const damaged = idx % 3 === 0 ? 1 : 0;
                const isGroc =
                  p.category === 'Groceries & Fresh' ||
                  p.category === 'Artisan Bakery & Sweets';
                return (
                  <tr key={p.id}>
                    <td className="px-5 py-3">
                      <div className="font-semibold text-[#172B4D]">{p.name}</div>
                      <div className="font-mono text-[11px] text-[#66756D]">{p.sku}</div>
                    </td>
                    <td className="px-5 py-3 font-bold">
                      <span className={p.stock <= 10 ? 'text-[#DC2626]' : 'text-[#15803D]'}>
                        {p.stock}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-slate-600">{reserved}</td>
                    <td className="px-5 py-3 text-rose-600">{damaged}</td>
                    <td className="px-5 py-3 text-xs text-[#66756D]">
                      {isGroc ? `B-${2026 + idx} • Exp 03/2027` : 'Non-perishable'}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={p.status} />
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        onClick={() => {
                          updateProduct(p.id, { stock: p.stock + 10, status: 'Active' });
                          setMovements((prev) => [
                            {
                              id: `MOV-${Date.now()}`,
                              sku: p.sku,
                              productName: p.name,
                              location:
                                locationFilter === 'All Locations'
                                  ? 'Main Store'
                                  : locationFilter,
                              change: '+10',
                              reason: 'Manual Restock',
                              timestamp: new Date().toLocaleString('en-IN'),
                            },
                            ...prev,
                          ]);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 text-[#168A55] text-xs font-semibold hover:bg-emerald-100 cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3" /> +10 Stock
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Stock Movement History */}
      <div className="bg-white rounded-2xl border border-[#E4EBE6] p-5 space-y-3 shadow-xs">
        <h3 className="font-display font-bold text-sm text-[#172B4D] flex items-center gap-2">
          <PackageCheck className="w-4 h-4 text-[#168A55]" /> Stock Movement History
        </h3>
        <div className="divide-y divide-slate-100 text-xs">
          {movements.map((m) => (
            <div key={m.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-bold text-[#172B4D]">{m.productName}</span>{' '}
                <span className="font-mono text-[#66756D]">({m.sku})</span>
                <div className="text-[#66756D]">
                  {m.location} • {m.reason}
                </div>
              </div>
              <div className="text-right">
                <span
                  className={`font-bold ${
                    m.change.startsWith('+') ? 'text-[#15803D]' : 'text-[#DC2626]'
                  }`}
                >
                  {m.change} units
                </span>
                <div className="text-[11px] text-[#66756D]">{m.timestamp}</div>
              </div>
            </div>
          ))}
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
        <div className="bg-white rounded-2xl border border-[#E4EBE6] p-5">
          <div className="text-xs text-[#66756D]">Tracked Shop Revenue</div>
          <div className="text-2xl font-display font-extrabold text-[#172B4D] mt-1">
            {formatINR(revenue)}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-[#E4EBE6] p-5">
          <div className="text-xs text-[#66756D]">Home Delivery Orders</div>
          <div className="text-2xl font-display font-extrabold text-[#168A55] mt-1">
            {deliveryCount}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-[#E4EBE6] p-5">
          <div className="text-xs text-[#66756D]">Store Pickup Orders</div>
          <div className="text-2xl font-display font-extrabold text-[#FF9F1C] mt-1">
            {pickupCount}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#E4EBE6] p-6">
        <h3 className="font-display font-bold text-base text-[#172B4D] mb-4">
          6-Month Fulfilment Revenue Split (₹)
        </h3>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E4EBE6" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="delivery" name="Home Delivery" fill="#168A55" radius={[6, 6, 0, 0]} />
              <Bar dataKey="pickup" name="Store Pickup" fill="#FF9F1C" radius={[6, 6, 0, 0]} />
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
      className="max-w-2xl bg-white rounded-2xl border border-[#E4EBE6] p-6 space-y-4 shadow-xs"
    >
      <h2 className="font-display font-bold text-lg text-[#172B4D]">Shop Profile & Business Info</h2>
      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1">Shop Name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2 text-sm"
        />
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Phone</label>
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Open Hours</label>
          <input
            type="text"
            value={openHours}
            onChange={(e) => setOpenHours(e.target.value)}
            className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2 text-sm"
          />
        </div>
      </div>
      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1">Address</label>
        <input
          type="text"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2 text-sm"
        />
      </div>
      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1">Description</label>
        <textarea
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2 text-sm"
        />
      </div>
      <button
        type="submit"
        className="px-6 py-2.5 rounded-xl bg-[#168A55] hover:bg-[#116B45] text-white text-sm font-semibold cursor-pointer"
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
      className="max-w-2xl bg-white rounded-2xl border border-[#E4EBE6] p-6 space-y-5 shadow-xs"
    >
      <h2 className="font-display font-bold text-lg text-[#172B4D]">
        Fulfilment & Shop Settings
      </h2>
      <div className="space-y-2">
        <label className="flex items-center gap-2.5 text-sm font-medium cursor-pointer">
          <input
            type="checkbox"
            checked={deliveryAvailable}
            onChange={(e) => setDeliveryAvailable(e.target.checked)}
            className="accent-[#168A55]"
          />
          Enable Local Home Delivery
        </label>
        <label className="flex items-center gap-2.5 text-sm font-medium cursor-pointer">
          <input
            type="checkbox"
            checked={pickupAvailable}
            onChange={(e) => setPickupAvailable(e.target.checked)}
            className="accent-[#FF9F1C]"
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
            className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2 text-sm"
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
            className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2 text-sm"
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
            className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2 text-sm"
          />
        </div>
      </div>

      <button
        type="submit"
        className="px-6 py-2.5 rounded-xl bg-[#168A55] hover:bg-[#116B45] text-white text-sm font-semibold cursor-pointer"
      >
        Save Settings
      </button>
    </form>
  );
};

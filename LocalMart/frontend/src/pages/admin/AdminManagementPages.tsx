import React, { useState } from 'react';
import { BadgeCheck, Search } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatINR, makeSvgFallback } from '../../utils/format';

export const AdminSellersPage: React.FC = () => {
  const { stores, toggleStoreVerification, updateStoreStatus } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const filtered = stores.filter(
    (s) =>
      (statusFilter === 'All' || s.status === statusFilter) &&
      (!search.trim() ||
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.city.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search shops or city..."
            className="w-full bg-white border border-[#E4EBE6] rounded-xl pl-10 pr-3.5 py-2 text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-white border border-[#E4EBE6] rounded-xl px-3.5 py-2 text-xs font-semibold"
        >
          <option value="All">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Suspended">Suspended</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-[#E4EBE6] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
              <tr>
                <th className="px-5 py-3">Shop</th>
                <th className="px-5 py-3">Owner</th>
                <th className="px-5 py-3">City</th>
                <th className="px-5 py-3">Verified</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((s) => (
                <tr key={s.id}>
                  <td className="px-5 py-3 font-semibold text-[#172B4D]">
                    <div>{s.name}</div>
                    <div className="text-[11px] text-slate-400 font-normal">{s.category}</div>
                  </td>
                  <td className="px-5 py-3">{s.ownerName}</td>
                  <td className="px-5 py-3">{s.city}</td>
                  <td className="px-5 py-3">
                    <button
                      onClick={() => toggleStoreVerification(s.id)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                        s.isVerified
                          ? 'bg-emerald-50 text-[#168A55]'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      <BadgeCheck className="w-3.5 h-3.5" />
                      {s.isVerified ? 'Verified' : 'Verify'}
                    </button>
                  </td>
                  <td className="px-5 py-3">
                    <StatusBadge status={s.status} />
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() =>
                        updateStoreStatus(s.id, s.status === 'Active' ? 'Suspended' : 'Active')
                      }
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                        s.status === 'Active'
                          ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                          : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                      }`}
                    >
                      {s.status === 'Active' ? 'Suspend' : 'Activate'}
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

export const AdminApplicationsPage: React.FC = () => {
  const { applications, approveSellerApplication, rejectSellerApplication } = useApp();

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-[#E4EBE6] p-5">
        <h2 className="font-display font-bold text-lg text-[#172B4D]">
          Seller Onboarding Applications
        </h2>
        <p className="text-xs text-slate-500">
          Approving an application immediately creates a live verified store on LocalMart.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {applications.map((app) => (
          <div
            key={app.id}
            className="bg-white rounded-2xl border border-[#E4EBE6] p-5 space-y-4 shadow-xs"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src={app.logo || makeSvgFallback(app.shopName)}
                  alt={app.shopName}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = makeSvgFallback(app.shopName);
                  }}
                  className="w-12 h-12 rounded-xl object-cover border border-[#E4EBE6]"
                />
                <div>
                  <h3 className="font-bold text-sm text-[#172B4D]">{app.shopName}</h3>
                  <div className="text-xs text-slate-500">
                    Owner: {app.ownerName} • {app.city}
                  </div>
                </div>
              </div>
              <StatusBadge status={app.status} />
            </div>

            <div className="text-xs text-slate-600 space-y-1 bg-slate-50 p-3 rounded-xl">
              <div>
                <strong>Category:</strong> {app.category}
              </div>
              <div>
                <strong>Address:</strong> {app.address}
              </div>
              <div>
                <strong>Contact:</strong> {app.email} • {app.phone}
              </div>
            </div>

            {app.status === 'Pending' && (
              <div className="flex gap-2 justify-end">
                <button
                  onClick={() => rejectSellerApplication(app.id)}
                  className="px-4 py-2 rounded-xl border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-50 cursor-pointer"
                >
                  Reject
                </button>
                <button
                  onClick={() => approveSellerApplication(app.id)}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                >
                  Approve & Publish Shop
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export const AdminCustomersPage: React.FC = () => {
  const { customers, toggleCustomerStatus } = useApp();
  const [search, setSearch] = useState('');

  const filtered = customers.filter(
    (c) =>
      !search.trim() ||
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.city.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search customers..."
          className="w-full bg-white border border-[#E4EBE6] rounded-xl pl-10 pr-3.5 py-2 text-sm"
        />
      </div>

      <div className="bg-white rounded-2xl border border-[#E4EBE6] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
              <tr>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">City</th>
                <th className="px-5 py-3">Orders</th>
                <th className="px-5 py-3">Total Spent</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((c) => (
                <tr key={c.id}>
                  <td className="px-5 py-3">
                    <div className="font-semibold text-[#172B4D]">{c.name}</div>
                    <div className="text-[11px] text-slate-400">{c.email}</div>
                  </td>
                  <td className="px-5 py-3">{c.city}</td>
                  <td className="px-5 py-3">{c.ordersCount}</td>
                  <td className="px-5 py-3 font-bold">{formatINR(c.totalSpent)}</td>
                  <td className="px-5 py-3">
                    <StatusBadge status={c.status} />
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => toggleCustomerStatus(c.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                        c.status === 'Active'
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {c.status === 'Active' ? 'Block' : 'Unblock'}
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

export const AdminProductsPage: React.FC = () => {
  const { products, updateProduct } = useApp();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const perPage = 10;

  const filtered = products.filter(
    (p) =>
      !search.trim() ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.storeName.toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const slice = filtered.slice((page - 1) * perPage, page * perPage);

  return (
    <div className="space-y-5">
      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search products or shop..."
          className="w-full bg-white border border-[#E4EBE6] rounded-xl pl-10 pr-3.5 py-2 text-sm"
        />
      </div>

      <div className="bg-white rounded-2xl border border-[#E4EBE6] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
              <tr>
                <th className="px-5 py-3">Product</th>
                <th className="px-5 py-3">Shop</th>
                <th className="px-5 py-3">Price</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Moderation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {slice.map((p) => (
                <tr key={p.id}>
                  <td className="px-5 py-3 font-semibold text-[#172B4D]">{p.name}</td>
                  <td className="px-5 py-3 text-slate-600">{p.storeName}</td>
                  <td className="px-5 py-3 font-bold">{formatINR(p.sellingPrice)}</td>
                  <td className="px-5 py-3">
                    <StatusBadge status={p.status} />
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() =>
                        updateProduct(p.id, {
                          status: p.status === 'Suspended' ? 'Active' : 'Suspended',
                        })
                      }
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                        p.status === 'Suspended'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {p.status === 'Suspended' ? 'Restore' : 'Suspend'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-5 py-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>
            Page {page} of {totalPages} ({filtered.length} products)
          </span>
          <div className="flex gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-3 py-1 rounded-lg border border-[#E4EBE6] disabled:opacity-40 cursor-pointer"
            >
              Prev
            </button>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1 rounded-lg border border-[#E4EBE6] disabled:opacity-40 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const AdminReportsPage: React.FC = () => {
  const { reports, resolveReport } = useApp();

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-[#E4EBE6] p-5">
        <h2 className="font-display font-bold text-lg text-[#172B4D]">Product Reports</h2>
        <p className="text-xs text-slate-500">
          Review customer flags and suspend non-compliant listings.
        </p>
      </div>

      <div className="space-y-3">
        {reports.map((rep) => (
          <div
            key={rep.id}
            className="bg-white rounded-2xl border border-[#E4EBE6] p-5 flex flex-wrap items-center justify-between gap-4 shadow-xs"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-[#172B4D]">{rep.productName}</span>
                <StatusBadge status={rep.status} />
              </div>
              <div className="text-xs text-slate-500">
                Shop: {rep.storeName} • Reported by {rep.reportedBy} on {rep.createdAt}
              </div>
              <div className="text-xs text-rose-700 font-medium">
                Reason: {rep.reason} — {rep.details}
              </div>
            </div>

            {rep.status === 'Open' && (
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => resolveReport(rep.id, 'Dismissed')}
                  className="px-3.5 py-2 rounded-xl border border-[#E4EBE6] text-xs font-semibold cursor-pointer"
                >
                  Dismiss
                </button>
                <button
                  onClick={() => resolveReport(rep.id, 'SuspendProduct')}
                  className="px-3.5 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                >
                  Suspend Product
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

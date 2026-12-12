import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Edit2, PlusCircle, Search, Trash2, UploadCloud } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import type { Product } from '../../types';
import { formatINR, makeSvgFallback } from '../../utils/format';

function getListingQualityScore(p: Product): number {
  let score = 40;
  if (p.name.length >= 12) score += 15;
  if (p.description.length >= 40) score += 15;
  if (p.images.length >= 1) score += 15;
  if (p.sku && p.brand) score += 15;
  return Math.min(100, score);
}

export const MyProductsPage: React.FC = () => {
  const { currentUser, products, stores, addProduct, updateProduct, deleteProduct, showToast } =
    useApp();
  const [searchParams] = useSearchParams();
  const storeId = currentUser?.storeId || stores[0]?.id;
  const store = stores.find((s) => s.id === storeId) || stores[0];

  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [statusFilter, setStatusFilter] = useState('All');
  const [editing, setEditing] = useState<Product | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkText, setBulkText] = useState(
    'Organic Turmeric Powder (200g),Groceries & Fresh,Spices & Oils,149,199,40,AKM-TUR-901,Anand Naturals\nHandwoven Cotton Tote Bag,Fashion & Apparel,Accessories,299,399,25,AKM-BAG-902,Vastraa'
  );

  const myProducts = products.filter(
    (p) =>
      p.storeId === storeId &&
      (statusFilter === 'All' || p.status === statusFilter) &&
      (!search.trim() ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.sku.toLowerCase().includes(search.toLowerCase()))
  );

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    updateProduct(editing.id, {
      name: editing.name,
      sellingPrice: Number(editing.sellingPrice),
      originalPrice: Number(editing.originalPrice),
      stock: Number(editing.stock),
      status: editing.status,
    });
    setEditing(null);
  };

  const handleBulkImport = (e: React.FormEvent) => {
    e.preventDefault();
    const lines = bulkText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    let imported = 0;
    lines.forEach((line) => {
      const [name, category, subcategory, sp, op, stock, sku, brand] = line.split(',');
      if (name && sp) {
        addProduct({
          storeId: store.id,
          storeName: store.name,
          name: name.trim(),
          description: `Bulk imported listing for ${name.trim()}.`,
          category: (category || 'Groceries & Fresh').trim(),
          subcategory: (subcategory || 'Organic Staples').trim(),
          sellingPrice: Number(sp) || 199,
          originalPrice: Number(op) || Number(sp) || 249,
          stock: Number(stock) || 20,
          sku: (sku || `BLK-${Date.now()}`).trim().toUpperCase(),
          brand: (brand || store.name).trim(),
          images: [makeSvgFallback(name.trim())],
        });
        imported++;
      }
    });
    setBulkOpen(false);
    showToast(`Bulk imported ${imported} product(s) to catalogue!`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by product name or SKU..."
              className="w-full bg-white border border-[#E4EBE6] rounded-xl pl-10 pr-3.5 py-2 text-sm focus:outline-none focus:border-[#168A55]"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-white border border-[#E4EBE6] rounded-xl px-3 py-2 text-xs font-semibold"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Draft">Draft</option>
            <option value="Out of Stock">Out of Stock</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setBulkOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white border border-[#E4EBE6] text-[#172B4D] text-xs font-semibold hover:bg-slate-50 cursor-pointer"
          >
            <UploadCloud className="w-4 h-4 text-[#168A55]" /> Bulk Upload CSV
          </button>
          <Link
            to="/seller/add-product"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#168A55] text-white text-xs font-semibold hover:bg-[#116B45]"
          >
            <PlusCircle className="w-4 h-4" /> Add Product
          </Link>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#E4EBE6] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 text-[#66756D] text-xs uppercase">
              <tr>
                <th className="px-5 py-3.5">Product</th>
                <th className="px-5 py-3.5">SKU</th>
                <th className="px-5 py-3.5">Price</th>
                <th className="px-5 py-3.5">Stock</th>
                <th className="px-5 py-3.5">Listing Quality</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {myProducts.map((p) => {
                const quality = getListingQualityScore(p);
                return (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.images[0] || makeSvgFallback(p.name)}
                          alt={p.name}
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src = makeSvgFallback(p.name);
                          }}
                          className="w-11 h-11 rounded-xl object-cover bg-slate-100 shrink-0"
                        />
                        <div>
                          <div className="font-semibold text-[#172B4D] line-clamp-1">{p.name}</div>
                          <div className="text-[11px] text-[#66756D]">{p.category}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-600">{p.sku}</td>
                    <td className="px-5 py-3.5">
                      <span className="font-bold text-[#172B4D]">{formatINR(p.sellingPrice)}</span>
                      {p.originalPrice > p.sellingPrice && (
                        <span className="block text-[11px] text-slate-400 line-through">
                          {formatINR(p.originalPrice)}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 font-semibold">{p.stock}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 rounded-full bg-slate-200 overflow-hidden">
                          <div
                            className={`h-full ${
                              quality >= 85 ? 'bg-[#168A55]' : 'bg-[#FF9F1C]'
                            }`}
                            style={{ width: `${quality}%` }}
                          />
                        </div>
                        <span className="text-[11px] font-bold">{quality}%</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={p.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => setEditing(p)}
                          className="p-2 rounded-lg text-slate-600 hover:bg-emerald-50 hover:text-[#168A55] cursor-pointer"
                          title="Edit product"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(p)}
                          className="p-2 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                          title="Delete product"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {myProducts.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-slate-400">
                    No products found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Product Modal */}
      <Modal open={!!editing} onClose={() => setEditing(null)} title="Edit Product">
        {editing && (
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Product Name</label>
              <input
                type="text"
                required
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Selling Price (₹)
                </label>
                <input
                  type="number"
                  required
                  value={editing.sellingPrice}
                  onChange={(e) =>
                    setEditing({ ...editing, sellingPrice: Number(e.target.value) })
                  }
                  className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Original Price (₹)
                </label>
                <input
                  type="number"
                  required
                  value={editing.originalPrice}
                  onChange={(e) =>
                    setEditing({ ...editing, originalPrice: Number(e.target.value) })
                  }
                  className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2 text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Stock</label>
                <input
                  type="number"
                  required
                  value={editing.stock}
                  onChange={(e) => setEditing({ ...editing, stock: Number(e.target.value) })}
                  className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Status</label>
                <select
                  value={editing.status}
                  onChange={(e) =>
                    setEditing({ ...editing, status: e.target.value as Product['status'] })
                  }
                  className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2 text-sm"
                >
                  <option value="Active">Active</option>
                  <option value="Draft">Draft</option>
                  <option value="Out of Stock">Out of Stock</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-xl border border-[#E4EBE6] text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#168A55] text-white text-xs font-semibold cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Confirm Product Deletion"
      >
        {deleteTarget && (
          <div className="space-y-4">
            <p className="text-xs sm:text-sm text-slate-600">
              Are you sure you want to delete <strong>{deleteTarget.name}</strong> ({deleteTarget.sku}) from your catalogue?
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border border-[#E4EBE6] text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  deleteProduct(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="px-4 py-2 rounded-xl bg-[#DC2626] text-white text-xs font-semibold cursor-pointer"
              >
                Delete Product
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Bulk Upload CSV Modal */}
      <Modal open={bulkOpen} onClose={() => setBulkOpen(false)} title="Bulk Product Upload (CSV Demo)">
        <form onSubmit={handleBulkImport} className="space-y-4">
          <p className="text-xs text-[#66756D]">
            Paste CSV lines (`Name,Category,Subcategory,SellingPrice,MRP,Stock,SKU,Brand`) to import multiple products into your storefront immediately:
          </p>
          <textarea
            rows={4}
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
            className="w-full border border-[#E4EBE6] rounded-xl p-3 text-xs font-mono"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setBulkOpen(false)}
              className="px-4 py-2 rounded-xl border border-[#E4EBE6] text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#168A55] text-white text-xs font-semibold cursor-pointer"
            >
              Import Products
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

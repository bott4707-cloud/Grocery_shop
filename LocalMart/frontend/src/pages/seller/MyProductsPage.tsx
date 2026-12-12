import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit2, PlusCircle, Search, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import type { Product } from '../../types';
import { formatINR, makeSvgFallback } from '../../utils/format';

export const MyProductsPage: React.FC = () => {
  const { currentUser, products, stores, updateProduct, deleteProduct } = useApp();
  const storeId = currentUser?.storeId || stores[0]?.id;
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Product | null>(null);

  const myProducts = products.filter(
    (p) =>
      p.storeId === storeId &&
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

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by product name or SKU..."
            className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-3.5 py-2 text-sm focus:outline-none focus:border-[#0866E8]"
          />
        </div>
        <Link
          to="/seller/add-product"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0866E8] text-white text-xs font-semibold hover:bg-[#0652BC]"
        >
          <PlusCircle className="w-4 h-4" /> Add Product
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
              <tr>
                <th className="px-5 py-3.5">Product</th>
                <th className="px-5 py-3.5">SKU</th>
                <th className="px-5 py-3.5">Price</th>
                <th className="px-5 py-3.5">Stock</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {myProducts.map((p) => (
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
                        <div className="font-semibold text-[#10264A] line-clamp-1">{p.name}</div>
                        <div className="text-[11px] text-slate-400">{p.category}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-slate-600">{p.sku}</td>
                  <td className="px-5 py-3.5">
                    <span className="font-bold text-[#10264A]">{formatINR(p.sellingPrice)}</span>
                    {p.originalPrice > p.sellingPrice && (
                      <span className="block text-[11px] text-slate-400 line-through">
                        {formatINR(p.originalPrice)}
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-3.5 font-semibold">{p.stock}</td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={p.status} />
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => setEditing(p)}
                        className="p-2 rounded-lg text-slate-600 hover:bg-blue-50 hover:text-[#0866E8] cursor-pointer"
                        title="Edit product"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteProduct(p.id)}
                        className="p-2 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                        title="Delete product"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {myProducts.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-400">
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
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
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
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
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
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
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
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Status</label>
                <select
                  value={editing.status}
                  onChange={(e) =>
                    setEditing({ ...editing, status: e.target.value as Product['status'] })
                  }
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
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
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#0866E8] text-white text-xs font-semibold cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, ImagePlus, RefreshCw, Trash2, AlertCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';

async function compressImageIfNeeded(file: File): Promise<string> {
  // Basic frontend compression using canvas when practical, returning object/data URL
  if (file.size <= 350 * 1024) {
    return URL.createObjectURL(file);
  }
  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      const maxDim = 900;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        const ratio = Math.min(maxDim / width, maxDim / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(objectUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (blob) {
            URL.revokeObjectURL(objectUrl);
            resolve(URL.createObjectURL(blob));
          } else {
            resolve(objectUrl);
          }
        },
        'image/jpeg',
        0.8
      );
    };
    img.onerror = () => resolve(objectUrl);
    img.src = objectUrl;
  });
}

export const AddProductPage: React.FC = () => {
  const { currentUser, stores, categories, addProduct, showToast } = useApp();
  const navigate = useNavigate();

  const storeId = currentUser?.storeId || stores[0]?.id;
  const store = stores.find((s) => s.id === storeId) || stores[0];

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(categories[0]?.name || 'Groceries & Fresh');
  const [subcategory, setSubcategory] = useState(
    categories[0]?.subcategories[0] || 'Organic Staples'
  );
  const [sellingPrice, setSellingPrice] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [stock, setStock] = useState('');
  const [sku, setSku] = useState('');
  const [brand, setBrand] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [publishedId, setPublishedId] = useState<string | null>(null);

  const subOptions = useMemo(() => {
    return categories.find((c) => c.name === category)?.subcategories || ['General'];
  }, [categories, category]);

  const validateAndProcessFile = async (file: File): Promise<string | null> => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowed.includes(file.type)) {
      showToast('Only JPG, PNG, WebP, or GIF images are allowed.', 'error');
      return null;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('Each image must be smaller than 5 MB.', 'error');
      return null;
    }
    return compressImageIfNeeded(file);
  };

  const handleAddImages = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const remaining = 4 - images.length;
    if (remaining <= 0) {
      showToast('Maximum 4 product images allowed.', 'warning');
      return;
    }
    const nextUrls: string[] = [];
    for (const file of files.slice(0, remaining)) {
      const url = await validateAndProcessFile(file);
      if (url) nextUrls.push(url);
    }
    setImages((prev) => [...prev, ...nextUrls]);
    e.target.value = '';
  };

  const handleReplaceImage = async (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await validateAndProcessFile(file);
    if (url) {
      setImages((prev) => prev.map((img, i) => (i === index ? url : img)));
    }
    e.target.value = '';
  };

  const handleRemoveImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const sp = Number(sellingPrice);
    const op = Number(originalPrice);
    const qty = Number(stock);

    if (!name.trim() || !description.trim() || !sku.trim() || !brand.trim()) {
      setError('Please fill in all required text fields.');
      return;
    }
    if (Number.isNaN(sp) || sp <= 0 || Number.isNaN(op) || op < sp) {
      setError('Original price must be greater than or equal to selling price (> ₹0).');
      return;
    }
    if (Number.isNaN(qty) || qty < 0) {
      setError('Stock quantity must be 0 or greater.');
      return;
    }
    if (images.length === 0) {
      setError('Please upload at least 1 product image (up to 4 allowed).');
      return;
    }

    const created = addProduct({
      storeId: store.id,
      storeName: store.name,
      name: name.trim(),
      description: description.trim(),
      category,
      subcategory,
      sellingPrice: sp,
      originalPrice: op,
      stock: qty,
      sku: sku.trim().toUpperCase(),
      brand: brand.trim(),
      images,
    });

    setPublishedId(created.id);
    setName('');
    setDescription('');
    setSellingPrice('');
    setOriginalPrice('');
    setStock('');
    setSku('');
    setBrand('');
    setImages([]);
  };

  return (
    <div className="max-w-4xl space-y-6">
      {publishedId && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-emerald-800 text-sm font-semibold">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>
              Product published & marked <strong>Active</strong>! It is now visible in My Products and on the Customer Storefront.
            </span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => navigate(`/product/${publishedId}`)}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
            >
              View on Storefront
            </button>
            <button
              onClick={() => navigate('/seller/products')}
              className="px-3.5 py-1.5 rounded-xl bg-white border border-emerald-300 text-emerald-800 text-xs font-semibold cursor-pointer"
            >
              Go to My Products
            </button>
          </div>
        </div>
      )}

      <form
        onSubmit={handlePublish}
        className="bg-white rounded-2xl border border-[#E4EBE6] p-6 sm:p-8 space-y-6 shadow-xs"
      >
        <div>
          <h2 className="text-xl font-display font-bold text-[#172B4D]">
            Add New Product to {store.name}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Local frontend preview only — images use browser object URLs and persist in demo state.
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-medium border border-rose-200">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Product Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Organic Nilgiri Green Tea (250g)"
              className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#168A55]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Product Description *
            </label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe ingredients, specifications, warranty, or freshness..."
              className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#168A55]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Category *</label>
            <select
              value={category}
              onChange={(e) => {
                const nextCat = e.target.value;
                setCategory(nextCat);
                const firstSub =
                  categories.find((c) => c.name === nextCat)?.subcategories[0] || 'General';
                setSubcategory(firstSub);
              }}
              className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#168A55]"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Subcategory *
            </label>
            <select
              value={subcategory}
              onChange={(e) => setSubcategory(e.target.value)}
              className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#168A55]"
            >
              {subOptions.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Selling Price (₹) *
            </label>
            <input
              type="number"
              min={1}
              required
              value={sellingPrice}
              onChange={(e) => setSellingPrice(e.target.value)}
              placeholder="e.g., 499"
              className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#168A55]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Original MRP Price (₹) *
            </label>
            <input
              type="number"
              min={1}
              required
              value={originalPrice}
              onChange={(e) => setOriginalPrice(e.target.value)}
              placeholder="e.g., 650"
              className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#168A55]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Stock Quantity *
            </label>
            <input
              type="number"
              min={0}
              required
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              placeholder="e.g., 25"
              className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#168A55]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">SKU Code *</label>
            <input
              type="text"
              required
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              placeholder="e.g., AKM-TEA-031"
              className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2.5 text-sm uppercase focus:outline-none focus:border-[#168A55]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">Brand *</label>
            <input
              type="text"
              required
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              placeholder="e.g., Anand Naturals"
              className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#168A55]"
            />
          </div>
        </div>

        {/* Image Uploader (Up to 4 images) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-600">
              Product Images ({images.length}/4) — JPG, PNG, WebP (Max 5MB, auto-compressed)
            </label>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {images.map((url, idx) => (
              <div
                key={idx}
                className="relative aspect-square rounded-2xl border border-[#E4EBE6] overflow-hidden group bg-slate-50"
              >
                <img src={url} alt={`Preview ${idx + 1}`} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-slate-900/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <label
                    className="p-2 rounded-xl bg-white text-slate-800 hover:bg-emerald-50 cursor-pointer"
                    title="Replace image"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleReplaceImage(idx, e)}
                      className="hidden"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(idx)}
                    className="p-2 rounded-xl bg-white text-rose-600 hover:bg-rose-50 cursor-pointer"
                    title="Remove image"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}

            {images.length < 4 && (
              <label className="aspect-square rounded-2xl border-2 border-dashed border-slate-300 hover:border-[#168A55] hover:bg-emerald-50/40 flex flex-col items-center justify-center gap-2 text-slate-500 cursor-pointer transition-colors p-3 text-center">
                <ImagePlus className="w-6 h-6 text-[#168A55]" />
                <span className="text-xs font-semibold">Add Image</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleAddImages}
                  className="hidden"
                />
              </label>
            )}
          </div>
        </div>

        <div className="pt-2 flex justify-end gap-3">
          <button
            type="submit"
            className="px-7 py-3 rounded-xl bg-[#168A55] hover:bg-[#116B45] text-white font-semibold text-sm transition-colors cursor-pointer"
          >
            Publish Product
          </button>
        </div>
      </form>
    </div>
  );
};

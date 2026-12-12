import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Store, Upload } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const SellerRegisterPage: React.FC = () => {
  const { categories, registerSellerApplication, quickDemoLogin } = useApp();
  const navigate = useNavigate();

  const [ownerName, setOwnerName] = useState('');
  const [shopName, setShopName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Bengaluru');
  const [category, setCategory] = useState(categories[0]?.name || 'Groceries & Fresh');
  const [logoPreview, setLogoPreview] = useState(
    'https://images.unsplash.com/photo-1534723452862-4c874018d66d?auto=format&fit=crop&w=300&q=80'
  );
  const [submitted, setSubmitted] = useState(false);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    const url = URL.createObjectURL(file);
    setLogoPreview(url);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    registerSellerApplication({
      ownerName,
      shopName,
      email,
      phone,
      address,
      city,
      category,
      logo: logoPreview,
    });
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="max-w-xl mx-auto px-4 py-14">
        <div className="bg-white rounded-3xl border border-emerald-200 p-8 text-center space-y-5 shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-display font-bold text-[#172B4D]">
            Seller Application Submitted!
          </h1>
          <p className="text-sm text-slate-600">
            Your application for <strong>{shopName}</strong> is now pending review. In this frontend prototype, you can approve it immediately from the Admin Console or preview the Seller Dashboard with a demo store.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              onClick={() => {
                quickDemoLogin('admin');
                navigate('/admin/applications');
              }}
              className="px-5 py-2.5 rounded-xl bg-[#FF9F1C] text-white text-sm font-semibold cursor-pointer"
            >
              Approve in Admin Demo
            </button>
            <button
              onClick={() => {
                quickDemoLogin('seller', 'store-1');
                navigate('/seller');
              }}
              className="px-5 py-2.5 rounded-xl bg-[#168A55] text-white text-sm font-semibold cursor-pointer"
            >
              Open Seller Demo
            </button>
            <Link
              to="/"
              className="px-5 py-2.5 rounded-xl border border-[#E4EBE6] text-slate-700 text-sm font-semibold"
            >
              Back Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="bg-white rounded-3xl border border-[#E4EBE6] shadow-lg p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <div className="w-12 h-12 rounded-2xl bg-[#168A55] text-white flex items-center justify-center shrink-0">
            <Store className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-display font-bold text-[#172B4D]">
              Register Your Local Shop
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Start selling to neighborhood customers with local delivery & store pickup (Frontend Demo).
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Owner Name *
              </label>
              <input
                type="text"
                required
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="e.g., Rajesh Anand"
                className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#168A55]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Shop Name *
              </label>
              <input
                type="text"
                required
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                placeholder="e.g., Anand Kirana & Organic Mart"
                className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#168A55]"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Email *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="shop@example.in"
                className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#168A55]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Phone *</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98201 11223"
                className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#168A55]"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Business Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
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
              <label className="block text-xs font-semibold text-slate-600 mb-1">City *</label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#168A55]"
              >
                {['Bengaluru', 'Mumbai', 'Pune', 'New Delhi', 'Kolkata', 'Hyderabad', 'Noida', 'Jaipur'].map(
                  (c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  )
                )}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Shop Address *
            </label>
            <textarea
              rows={2}
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Shop number, market/street, landmark, pincode"
              className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#168A55]"
            />
          </div>

          {/* Shop Logo Upload Preview */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-2">
              Shop Logo Preview (Local File Preview)
            </label>
            <div className="flex items-center gap-4">
              <img
                src={logoPreview}
                alt="Shop logo preview"
                className="w-16 h-16 rounded-2xl object-cover border border-[#E4EBE6]"
              />
              <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E4EBE6] hover:border-[#168A55] text-xs font-semibold text-slate-700 cursor-pointer">
                <Upload className="w-4 h-4 text-[#168A55]" />
                Choose Logo Image
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-xl bg-[#168A55] hover:bg-[#116B45] text-white font-semibold text-sm transition-colors cursor-pointer"
          >
            Submit Seller Registration
          </button>
        </form>
      </div>
    </div>
  );
};

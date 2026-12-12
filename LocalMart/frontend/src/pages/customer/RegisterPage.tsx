import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { UserRole } from '../../types';

export const RegisterPage: React.FC = () => {
  const { accounts, registerCustomer } = useApp();
  const navigate = useNavigate();

  const [role, setRole] = useState<Exclude<UserRole, 'admin'>>('customer');
  const [name, setName] = useState('');
  const [shopName, setShopName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Bengaluru');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !email.trim() || !phone.trim() || !address.trim()) {
      setError('Please complete all required fields.');
      return;
    }
    if (password.length < 4) {
      setError('Demo password must be at least 4 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Password and Confirm Password do not match.');
      return;
    }
    const duplicate = accounts.some(
      (a) => a.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (duplicate) {
      setError('A demo account with this email already exists. Please sign in instead.');
      return;
    }

    registerCustomer({ name, email, phone, city, address, role, password, shopName });
    if (role === 'seller') navigate('/seller/dashboard');
    else if (role === 'restaurant') navigate('/restaurant/dashboard');
    else if (role === 'delivery') navigate('/delivery/dashboard');
    else navigate('/account');
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-10">
      <div className="bg-white rounded-3xl border border-[#E4EBE6] shadow-lg p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-1.5">
          <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-50 text-[#168A55]">
            Frontend Demo Registration
          </span>
          <h1 className="text-2xl font-display font-bold text-[#172B4D]">
            Create Individual Account
          </h1>
          <p className="text-xs text-[#66756D]">
            Register as a Customer, Seller, Restaurant Partner, or Delivery Partner.
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 text-[#DC2626] text-xs font-medium border border-rose-200">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Account Type *
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  { key: 'customer', label: 'Customer' },
                  { key: 'seller', label: 'Seller' },
                  { key: 'restaurant', label: 'Restaurant' },
                  { key: 'delivery', label: 'Delivery' },
                ] as const
              ).map((r) => (
                <button
                  type="button"
                  key={r.key}
                  onClick={() => setRole(r.key)}
                  className={`py-2 px-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                    role === r.key
                      ? 'bg-[#168A55] text-white border-[#168A55]'
                      : 'bg-[#F7F9F7] text-[#263A32] border-[#E4EBE6]'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Rohan Verma"
              className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#168A55]"
            />
          </div>

          {role === 'seller' && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Shop Name *</label>
              <input
                type="text"
                required
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                placeholder="e.g., Verma Fresh Mart"
                className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#168A55]"
              />
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Email *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.in"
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
                placeholder="+91 98201 00000"
                className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#168A55]"
              />
            </div>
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

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Demo Password *</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 4 chars"
                  className="w-full border border-[#E4EBE6] rounded-xl pl-3.5 pr-10 py-2.5 text-sm focus:outline-none focus:border-[#168A55]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#66756D] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Confirm Password *</label>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#168A55]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Address *
            </label>
            <textarea
              rows={2}
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House/Flat No, Street, Landmark, Pincode"
              className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#168A55]"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#168A55] hover:bg-[#116B45] text-white font-semibold text-sm transition-colors cursor-pointer"
          >
            Create Demo Account
          </button>
        </form>

        <div className="text-center text-xs text-[#66756D]">
          Already have an account?{' '}
          <Link to="/login" className="text-[#168A55] font-semibold hover:underline">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

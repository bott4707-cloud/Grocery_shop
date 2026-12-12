import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';

export const RegisterPage: React.FC = () => {
  const { registerCustomer } = useApp();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Bengaluru');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !phone.trim() || !address.trim()) return;
    registerCustomer({ name, email, phone, city, address });
    navigate('/');
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-10">
      <div className="bg-white rounded-3xl border border-[#E4EBE6] shadow-lg p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-1.5">
          <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-50 text-[#168A55]">
            Frontend Demo Registration
          </span>
          <h1 className="text-2xl font-display font-bold text-[#172B4D]">
            Create Customer Account
          </h1>
          <p className="text-xs text-slate-500">
            Shop from verified local stores with delivery or instant store pickup.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Aarav Mehta"
              className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#168A55]"
            />
          </div>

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

          <div className="grid sm:grid-cols-2 gap-4">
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
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Password *</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a password"
                className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#168A55]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Delivery Address *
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
            Create Account
          </button>
        </form>

        <div className="text-center text-xs text-slate-500">
          Already have an account?{' '}
          <Link to="/login" className="text-[#168A55] font-semibold hover:underline">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

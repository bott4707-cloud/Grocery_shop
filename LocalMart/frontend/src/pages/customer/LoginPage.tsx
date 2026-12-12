import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Store, User, AlertCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { UserRole } from '../../types';

export const LoginPage: React.FC = () => {
  const { login, quickDemoLogin } = useApp();
  const navigate = useNavigate();

  const [role, setRole] = useState<UserRole>('customer');
  const [email, setEmail] = useState('aarav.mehta@example.in');
  const [password, setPassword] = useState('demo1234');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = login(email, password, role);
    if (!res.ok) {
      setError(res.error || 'Login failed');
      return;
    }
    if (role === 'seller') navigate('/seller');
    else if (role === 'admin') navigate('/admin');
    else navigate('/');
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white rounded-3xl border border-[#E4EBE6] shadow-lg p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-1.5">
          <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-amber-50 text-[#FF9F1C] border border-amber-200">
            Simulated Frontend Login (Demo)
          </span>
          <h1 className="text-2xl font-display font-bold text-[#172B4D]">
            Sign in to LocalMart
          </h1>
          <p className="text-xs text-slate-500">
            Choose your role or use one-click demo access below.
          </p>
        </div>

        {/* Role Selector */}
        <div className="grid grid-cols-3 gap-2 bg-slate-100 p-1 rounded-xl">
          {(
            [
              { key: 'customer', label: 'Customer', icon: <User className="w-3.5 h-3.5" /> },
              { key: 'seller', label: 'Seller', icon: <Store className="w-3.5 h-3.5" /> },
              { key: 'admin', label: 'Admin', icon: <ShieldCheck className="w-3.5 h-3.5" /> },
            ] as const
          ).map((r) => (
            <button
              key={r.key}
              type="button"
              onClick={() => {
                setRole(r.key);
                if (r.key === 'customer') setEmail('aarav.mehta@example.in');
                if (r.key === 'seller') setEmail('rajesh@anandkirana.in');
                if (r.key === 'admin') setEmail('admin@localmart.in');
              }}
              className={`py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                role === r.key
                  ? 'bg-white text-[#168A55] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {r.icon}
              {r.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-medium border border-rose-200">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#168A55]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Password (Any demo password)
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#168A55]"
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#168A55] hover:bg-[#116B45] text-white font-semibold text-sm transition-colors cursor-pointer"
          >
            Sign In as {role.charAt(0).toUpperCase() + role.slice(1)}
          </button>
        </form>

        {/* Quick Demo Access */}
        <div className="pt-4 border-t border-slate-100 space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 text-center">
            Instant 1-Click Demo Login
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => {
                quickDemoLogin('customer');
                navigate('/');
              }}
              className="py-2 px-2 rounded-xl border border-[#E4EBE6] hover:border-[#168A55] text-xs font-semibold text-[#172B4D] cursor-pointer"
            >
              Customer
            </button>
            <button
              type="button"
              onClick={() => {
                quickDemoLogin('seller', 'store-1');
                navigate('/seller');
              }}
              className="py-2 px-2 rounded-xl border border-[#E4EBE6] hover:border-[#168A55] text-xs font-semibold text-[#168A55] cursor-pointer"
            >
              Seller Hub
            </button>
            <button
              type="button"
              onClick={() => {
                quickDemoLogin('admin');
                navigate('/admin');
              }}
              className="py-2 px-2 rounded-xl border border-[#E4EBE6] hover:border-[#FF9F1C] text-xs font-semibold text-[#FF9F1C] cursor-pointer"
            >
              Admin
            </button>
          </div>
        </div>

        <div className="text-center text-xs text-slate-500">
          New to LocalMart?{' '}
          <Link to="/register" className="text-[#168A55] font-semibold hover:underline">
            Create Customer Account
          </Link>
        </div>
      </div>
    </div>
  );
};

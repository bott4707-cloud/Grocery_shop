import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Bike,
  Lock,
  ShieldCheck,
  Store,
  User,
  UtensilsCrossed,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { UserRole } from '../../types';

const ROLE_OPTIONS: {
  key: UserRole;
  label: string;
  email: string;
  target: string;
  icon: React.ReactNode;
}[] = [
  {
    key: 'customer',
    label: 'Customer',
    email: 'aarav.mehta@example.in',
    target: '/dashboard',
    icon: <User className="w-3.5 h-3.5" />,
  },
  {
    key: 'seller',
    label: 'Seller',
    email: 'rajesh@anandkirana.in',
    target: '/seller',
    icon: <Store className="w-3.5 h-3.5" />,
  },
  {
    key: 'restaurant',
    label: 'Restaurant',
    email: 'partner@spicekitchen.in',
    target: '/restaurant/dashboard',
    icon: <UtensilsCrossed className="w-3.5 h-3.5" />,
  },
  {
    key: 'delivery',
    label: 'Delivery',
    email: 'ramesh.rider@localmart.in',
    target: '/delivery/dashboard',
    icon: <Bike className="w-3.5 h-3.5" />,
  },
  {
    key: 'admin',
    label: 'Admin',
    email: 'admin@localmart.in',
    target: '/admin',
    icon: <ShieldCheck className="w-3.5 h-3.5" />,
  },
];

export const LoginPage: React.FC = () => {
  const { login, quickDemoLogin } = useApp();
  const navigate = useNavigate();

  const [role, setRole] = useState<UserRole>('customer');
  const [email, setEmail] = useState('aarav.mehta@example.in');
  const [password, setPassword] = useState('demo1234');
  const [error, setError] = useState('');

  const handleRolePick = (r: (typeof ROLE_OPTIONS)[number]) => {
    setRole(r.key);
    setEmail(r.email);
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = login(email, password, role);
    if (!res.ok) {
      setError(res.error || 'Login failed');
      return;
    }
    const target = ROLE_OPTIONS.find((r) => r.key === role)?.target || '/dashboard';
    navigate(target);
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-12">
      <div className="bg-white rounded-3xl border border-[#E4EBE6] shadow-lg p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-1.5">
          <div className="w-12 h-12 rounded-2xl bg-[#172B4D] text-white flex items-center justify-center mx-auto mb-2">
            <Lock className="w-6 h-6 text-[#FF9F1C]" />
          </div>
          <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-amber-50 text-[#D97706] border border-amber-200">
            Simulated Role-Based Login (Frontend Demo)
          </span>
          <h1 className="text-2xl font-display font-bold text-[#172B4D]">
            Sign in to LocalMart System
          </h1>
          <p className="text-xs text-[#66756D]">
            Select your account role to sign in and open your personalized dashboard.
          </p>
        </div>

        {/* 5-Role Selector */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 bg-[#F7F9F7] border border-[#E4EBE6] p-1.5 rounded-2xl">
          {ROLE_OPTIONS.map((r) => (
            <button
              key={r.key}
              type="button"
              onClick={() => handleRolePick(r)}
              className={`py-2 px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                role === r.key
                  ? 'bg-[#168A55] text-white shadow-xs'
                  : 'text-[#66756D] hover:text-[#172B4D]'
              }`}
            >
              {r.icon}
              <span>{r.label}</span>
            </button>
          ))}
        </div>

        {error && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 text-[#DC2626] text-xs font-medium border border-rose-200">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#263A32] mb-1">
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
            <label className="block text-xs font-semibold text-[#263A32] mb-1">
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
            Sign In & Open {ROLE_OPTIONS.find((r) => r.key === role)?.label} Dashboard
          </button>
        </form>

        {/* Quick Demo Access */}
        <div className="pt-4 border-t border-slate-100 space-y-2.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#66756D] text-center">
            Instant 1-Click Demo Role Access
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {ROLE_OPTIONS.map((r) => (
              <button
                key={r.key}
                type="button"
                onClick={() => {
                  quickDemoLogin(r.key, r.key === 'seller' ? 'store-1' : undefined);
                  navigate(r.target);
                }}
                className="py-2 px-2 rounded-xl border border-[#E4EBE6] hover:border-[#168A55] hover:bg-emerald-50 text-xs font-semibold text-[#172B4D] cursor-pointer"
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        <div className="text-center text-xs text-[#66756D]">
          New Customer?{' '}
          <Link to="/register" className="text-[#168A55] font-semibold hover:underline">
            Create Customer Account
          </Link>
        </div>
      </div>
    </div>
  );
};

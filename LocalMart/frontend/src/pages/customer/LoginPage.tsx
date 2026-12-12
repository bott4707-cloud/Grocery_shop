import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, KeyRound, Lock } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Modal } from '../../components/common/Modal';
import type { UserRole } from '../../types';

function getHomeForRole(role: UserRole): string {
  switch (role) {
    case 'seller':
      return '/seller/dashboard';
    case 'restaurant':
      return '/restaurant/dashboard';
    case 'delivery':
      return '/delivery/dashboard';
    case 'admin':
      return '/admin/dashboard';
    default:
      return '/account';
  }
}

export const LoginPage: React.FC = () => {
  const { accounts, login, quickDemoLogin, showToast } = useApp();
  const navigate = useNavigate();

  const [email, setEmail] = useState('aarav.mehta@example.in');
  const [password, setPassword] = useState('demo1234');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSent, setForgotSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 4) {
      setError('Password must be at least 4 characters.');
      return;
    }
    setIsLoading(true);
    setTimeout(() => {
      const res = login(email, password);
      setIsLoading(false);
      if (!res.ok || !res.user) {
        setError(res.error || 'Invalid credentials');
        return;
      }
      if (!rememberMe) {
        try {
          sessionStorage.setItem('lm_session_temp', '1');
        } catch {
          // ignore
        }
      }
      navigate(getHomeForRole(res.user.role));
    }, 220);
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setForgotSent(true);
    showToast(`Demo password reset instructions simulated for ${forgotEmail}`, 'info');
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-10">
      <div className="max-w-5xl mx-auto grid lg:grid-cols-12 gap-6 items-start">
        {/* Sign In Form */}
        <div className="lg:col-span-6 bg-white rounded-3xl border border-[#E4EBE6] shadow-lg p-6 sm:p-8 space-y-5">
          <div className="space-y-1.5">
            <div className="w-11 h-11 rounded-2xl bg-[#172B4D] text-white flex items-center justify-center mb-2">
              <Lock className="w-5 h-5 text-[#FF9F1C]" />
            </div>
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-amber-50 text-[#D97706] border border-amber-200">
              Frontend Demo Login Only
            </span>
            <h1 className="text-2xl font-display font-bold text-[#172B4D]">
              Sign in to LocalMart
            </h1>
            <p className="text-xs text-[#66756D]">
              Each demo account has its own isolated cart, wishlist, orders, and role dashboard.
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
              <label className="block text-xs font-semibold text-[#263A32] mb-1">
                Email Address
              </label>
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
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-[#263A32]">Demo Password</label>
                <button
                  type="button"
                  onClick={() => {
                    setForgotEmail(email);
                    setForgotSent(false);
                    setForgotOpen(true);
                  }}
                  className="text-xs font-semibold text-[#168A55] hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full border border-[#E4EBE6] rounded-xl pl-3.5 pr-10 py-2.5 text-sm focus:outline-none focus:border-[#168A55]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#66756D] hover:text-[#172B4D] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="inline-flex items-center gap-2 text-[#66756D] cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="accent-[#168A55]"
                />
                Remember demo session
              </label>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-xl bg-[#168A55] hover:bg-[#116B45] disabled:opacity-60 text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              {isLoading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="text-center text-xs text-[#66756D] pt-2 border-t border-slate-100">
            New to LocalMart?{' '}
            <Link to="/register" className="text-[#168A55] font-semibold hover:underline">
              Create an Individual Demo Account
            </Link>
          </div>
        </div>

        {/* Seeded Demo Accounts Directory (for testing account isolation) */}
        <div className="lg:col-span-6 bg-white rounded-3xl border border-[#E4EBE6] shadow-xs p-6 space-y-4">
          <div>
            <h2 className="font-display font-bold text-lg text-[#172B4D]">
              Seeded Demo Accounts (Test Isolation)
            </h2>
            <p className="text-xs text-[#66756D]">
              Click any account below to sign in directly. Demo password for all seeded accounts is{' '}
              <code className="px-1.5 py-0.5 rounded bg-[#F7F9F7] border border-[#E4EBE6] font-mono">
                demo1234
              </code>
              .
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-2.5 max-h-[420px] overflow-y-auto pr-1">
            {accounts.map((acc) => (
              <button
                key={acc.id}
                type="button"
                onClick={() => {
                  quickDemoLogin(acc.role, acc.storeId, acc.id);
                  navigate(getHomeForRole(acc.role));
                }}
                className="p-3 rounded-2xl border border-[#E4EBE6] hover:border-[#168A55] hover:bg-emerald-50/50 text-left transition-all cursor-pointer space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-xs text-[#172B4D] truncate">{acc.name}</span>
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#172B4D] text-white shrink-0">
                    {acc.role}
                  </span>
                </div>
                <div className="text-[11px] text-[#66756D] truncate">{acc.email}</div>
                <div className="text-[10px] font-semibold text-[#168A55]">
                  {acc.storeId
                    ? `Shop: ${acc.storeId}`
                    : acc.restaurantId
                    ? `Kitchen: ${acc.restaurantId}`
                    : acc.deliveryPartnerId
                    ? `Rider: ${acc.deliveryPartnerId}`
                    : acc.city}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Forgot Password Demo Modal */}
      <Modal
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Forgot Password (Demo)"
      >
        {forgotSent ? (
          <div className="space-y-4 text-xs text-[#263A32]">
            <p>
              In a production backend, a password reset link would be emailed to{' '}
              <strong>{forgotEmail}</strong>. For this frontend-only demonstration, all seeded accounts use{' '}
              <strong className="font-mono">demo1234</strong>.
            </p>
            <button
              onClick={() => setForgotOpen(false)}
              className="w-full py-2.5 rounded-xl bg-[#168A55] text-white font-semibold cursor-pointer"
            >
              Back to Login
            </button>
          </div>
        ) : (
          <form onSubmit={handleForgotSubmit} className="space-y-4">
            <div className="flex items-center gap-2 text-xs text-[#66756D]">
              <KeyRound className="w-4 h-4 text-[#FF9F1C]" />
              <span>Enter your account email to simulate a password reset request.</span>
            </div>
            <input
              type="email"
              required
              value={forgotEmail}
              onChange={(e) => setForgotEmail(e.target.value)}
              placeholder="name@example.in"
              className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2.5 text-sm"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#168A55] text-white text-xs font-semibold cursor-pointer"
            >
              Send Demo Reset Link
            </button>
          </form>
        )}
      </Modal>
    </div>
  );
};

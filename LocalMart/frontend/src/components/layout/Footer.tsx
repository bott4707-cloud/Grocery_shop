import React from 'react';
import { Link } from 'react-router-dom';
import { Store, Truck, ShieldCheck, RotateCcw } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const Footer: React.FC = () => {
  const { resetDemoData } = useApp();

  return (
    <footer className="bg-[#10264A] text-slate-300 mt-16 pb-20 md:pb-0">
      {/* Value Props Strip */}
      <div className="border-b border-white/10">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-[#FF6B00] shrink-0">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-white">Verified Local Shops</div>
              <div className="text-xs text-slate-400">Direct from neighborhood stores</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-sky-400 shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-white">Delivery or Pickup</div>
              <div className="text-xs text-slate-400">Choose per shop at checkout</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-emerald-400 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-white">Frontend Prototype</div>
              <div className="text-xs text-slate-400">Simulated auth & demo payments</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={resetDemoData}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 text-[#FF6B00]" />
              Reset Demo Data
            </button>
          </div>
        </div>
      </div>

      {/* Links */}
      <div className="w-full px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-2 md:grid-cols-4 gap-8 text-sm">
        <div>
          <div className="font-display font-extrabold text-xl text-white mb-2">
            Local<span className="text-[#FF6B00]">Mart</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed mb-3">
            Shop Local • Grow Local. Empowering neighborhood businesses with modern online storefronts, instant store pickup, and local delivery.
          </p>
          <div className="flex items-center gap-2 text-xs">
            <a href="#facebook" onClick={(e) => e.preventDefault()} className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors">Facebook</a>
            <a href="#instagram" onClick={(e) => e.preventDefault()} className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors">Instagram</a>
            <a href="#x" onClick={(e) => e.preventDefault()} className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors">X</a>
          </div>
        </div>
        <div>
          <h4 className="font-semibold text-white mb-3">About & Support</h4>
          <ul className="space-y-2 text-xs">
            <li><Link to="/" className="hover:text-white">About LocalMart</Link></li>
            <li><Link to="/reviews" className="hover:text-white">Customer Support</Link></li>
            <li><Link to="/orders" className="hover:text-white">Help Center & Tracking</Link></li>
            <li><a href="#privacy" onClick={(e) => e.preventDefault()} className="hover:text-white">Privacy Policy</a></li>
            <li><a href="#terms" onClick={(e) => e.preventDefault()} className="hover:text-white">Terms & Conditions</a></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-white mb-3">Customer & Seller</h4>
          <ul className="space-y-2 text-xs">
            <li><Link to="/categories" className="hover:text-white">All Categories</Link></li>
            <li><Link to="/products" className="hover:text-white">Browse Products</Link></li>
            <li><Link to="/wishlist" className="hover:text-white">Saved Wishlist</Link></li>
            <li><Link to="/seller/register" className="hover:text-white">Seller Registration</Link></li>
            <li><Link to="/seller" className="hover:text-white">Seller Dashboard</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-white mb-3">Marketplace Admin</h4>
          <ul className="space-y-2 text-xs">
            <li><Link to="/admin" className="hover:text-white">Admin Overview</Link></li>
            <li><Link to="/admin/applications" className="hover:text-white">Seller Applications</Link></li>
            <li><Link to="/admin/orders" className="hover:text-white">Monitor Orders</Link></li>
            <li><Link to="/login" className="hover:text-white">Demo Role Login</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-4 text-center text-xs text-slate-400">
        © 2026 LocalMart Frontend Prototype • Built with React, TypeScript, Tailwind CSS & LocalStorage
      </div>
    </footer>
  );
};

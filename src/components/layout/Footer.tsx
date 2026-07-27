/**
 * @file components/layout/Footer.tsx
 * Footer component for landing and authentication pages.
 */

import React from 'react';
import { BrainCircuit, ShieldAlert, Code } from 'lucide-react';
import { PageRoute } from '../../types';

interface FooterProps {
  onNavigate: (route: PageRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-[#0F172A] text-slate-300 pt-12 pb-8 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-10 border-b border-slate-800">
          {/* Brand Info */}
          <div className="md:col-span-1 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white">
                <BrainCircuit className="w-5 h-5" />
              </div>
              <span className="font-bold text-white text-lg tracking-tight">FinAI</span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              AI-powered market analysis, stock insights, portfolio management, and risk intelligence in one platform.
            </p>
          </div>

          {/* Platform Directory */}
          <div>
            <h4 className="font-semibold text-white text-xs uppercase tracking-wider mb-3">PLATFORM</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <button onClick={() => onNavigate('dashboard')} className="hover:text-sky-400 transition-colors">
                  Dashboard
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('watchlist')} className="hover:text-sky-400 transition-colors">
                  Watchlist
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('portfolio')} className="hover:text-sky-400 transition-colors">
                  Portfolio
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('prediction')} className="hover:text-sky-400 transition-colors">
                  AI Analysis
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('risk-analysis')} className="hover:text-sky-400 transition-colors">
                  Risk Analysis
                </button>
              </li>
            </ul>
          </div>

          {/* Account */}
          <div>
            <h4 className="font-semibold text-white text-xs uppercase tracking-wider mb-3">ACCOUNT</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <button onClick={() => onNavigate('profile')} className="hover:text-sky-400 transition-colors">
                  Profile & Settings
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('login')} className="hover:text-sky-400 transition-colors">
                  Sign In
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('register')} className="hover:text-sky-400 transition-colors">
                  Register Account
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Disclaimer & Copyright */}
        <div className="pt-6 space-y-4 text-xs text-slate-500">
          <p className="text-[11px] leading-relaxed text-slate-400">
            <strong>Disclaimer:</strong> FinAI provides analytical and educational insights and does not constitute financial or investment advice. Market investments involve risk.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-800/80 pt-4">
            <p>© 2026 FinAI. All rights reserved.</p>
            <p className="text-slate-400">AI Stock Prediction & Portfolio Allocation System</p>
          </div>
        </div>
      </div>
    </footer>
  );
};

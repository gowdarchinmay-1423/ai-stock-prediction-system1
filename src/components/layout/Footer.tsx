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
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-slate-800">
          {/* Brand Info */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white">
                <BrainCircuit className="w-5 h-5" />
              </div>
              <span className="font-bold text-white text-lg tracking-tight">FinAI Major Project</span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed mb-4">
              AI-Powered Stock Prediction and Portfolio Allocation System. Built as a final-year engineering major project Phase 1 frontend.
            </p>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-800 text-slate-300 text-xs font-mono border border-slate-700">
              <Code className="w-3.5 h-3.5 text-sky-400" />
              <span>Phase 1 Frontend Architecture</span>
            </div>
          </div>

          {/* Page Directory */}
          <div>
            <h4 className="font-semibold text-white text-sm mb-3 uppercase tracking-wider text-xs">Page Navigation</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <button onClick={() => onNavigate('landing')} className="hover:text-sky-400 transition-colors">
                  Landing Page
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('dashboard')} className="hover:text-sky-400 transition-colors">
                  Main Dashboard
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('stock-details')} className="hover:text-sky-400 transition-colors">
                  Stock Details
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('portfolio')} className="hover:text-sky-400 transition-colors">
                  Portfolio Allocation
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('prediction')} className="hover:text-sky-400 transition-colors">
                  AI Prediction Model
                </button>
              </li>
            </ul>
          </div>

          {/* Analytical Modules */}
          <div>
            <h4 className="font-semibold text-white text-sm mb-3 uppercase tracking-wider text-xs">Analytics & Account</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <button onClick={() => onNavigate('risk-analysis')} className="hover:text-sky-400 transition-colors">
                  Risk Analysis
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('watchlist')} className="hover:text-sky-400 transition-colors">
                  Watchlist
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('profile')} className="hover:text-sky-400 transition-colors">
                  User Profile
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
              <li>
                <button onClick={() => onNavigate('404')} className="hover:text-sky-400 transition-colors">
                  404 Page Preview
                </button>
              </li>
            </ul>
          </div>

          {/* Academic Disclaimer */}
          <div>
            <h4 className="font-semibold text-white text-sm mb-3 uppercase tracking-wider text-xs">Academic Disclaimer</h4>
            <div className="p-3 rounded-lg bg-slate-800/80 border border-slate-700/80 text-xs text-slate-400 space-y-2">
              <div className="flex items-center gap-1.5 text-amber-400 font-medium">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>Major Project Scope</span>
              </div>
              <p className="text-[11px] leading-normal">
                This software interface is designed solely for educational and major project presentation purposes. Stock data and metrics are simulated for Phase 1.
              </p>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© 2026 AI-Powered Stock Prediction & Portfolio Allocation System. Final-Year Engineering Project.</p>
          <p className="text-slate-400">Tech Stack: React • TypeScript • Tailwind CSS • Framer Motion • Recharts</p>
        </div>
      </div>
    </footer>
  );
};

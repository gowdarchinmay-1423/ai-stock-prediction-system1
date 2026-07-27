/**
 * @file components/layout/Header.tsx
 * Public top header navbar for Landing, Login, and Register pages.
 */

import React from 'react';
import { BrainCircuit, ArrowRight, LayoutDashboard } from 'lucide-react';
import { PageRoute } from '../../types';
import { Button } from '../ui/Button';

interface HeaderProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
}

export const Header: React.FC<HeaderProps> = ({ currentRoute, onNavigate }) => {
  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <div 
          onClick={() => onNavigate('landing')} 
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#2563EB] to-[#38BDF8] flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform duration-200">
            <BrainCircuit className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-slate-900 text-lg tracking-tight">FinAI</span>
              <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 bg-blue-50 text-[#2563EB] rounded border border-blue-200">
                Major Project
              </span>
            </div>
            <p className="text-[10px] text-slate-500 font-medium leading-none">Stock & Portfolio Allocation</p>
          </div>
        </div>

        {/* Public Navigation Links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
          <button
            onClick={() => onNavigate('landing')}
            className={`hover:text-[#2563EB] transition-colors ${currentRoute === 'landing' ? 'text-[#2563EB] font-semibold' : ''}`}
          >
            Features
          </button>
          <button
            onClick={() => onNavigate('dashboard')}
            className="hover:text-[#2563EB] transition-colors flex items-center gap-1"
          >
            <LayoutDashboard className="w-4 h-4" />
            Dashboard UI
          </button>
          <button
            onClick={() => onNavigate('prediction')}
            className="hover:text-[#2563EB] transition-colors"
          >
            AI Models
          </button>
          <button
            onClick={() => onNavigate('risk-analysis')}
            className="hover:text-[#2563EB] transition-colors"
          >
            Risk Analysis
          </button>
        </nav>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('login')}
            className={`text-sm font-semibold px-3 py-2 rounded-lg transition-colors ${
              currentRoute === 'login' ? 'text-[#2563EB] bg-blue-50' : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            Sign In
          </button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => onNavigate('register')}
            icon={<ArrowRight className="w-4 h-4" />}
          >
            Get Started
          </Button>
        </div>
      </div>
    </header>
  );
};

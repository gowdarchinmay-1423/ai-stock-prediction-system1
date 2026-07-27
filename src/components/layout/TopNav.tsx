/**
 * @file components/layout/TopNav.tsx
 * Top Navigation bar for internal application pages with Search, Notifications, User Profile & Route Title.
 */

import React, { useState } from 'react';
import { Menu, Search, Bell, Sparkles, ChevronDown, User, LogOut, CheckCircle2 } from 'lucide-react';
import { PageRoute } from '../../types';
import { useAuth } from '../../contexts/AuthContext';

interface TopNavProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
  onOpenMobileSidebar: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  currentRoute,
  onNavigate,
  onOpenMobileSidebar,
}) => {
  const { user, logout } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const userName = user?.name || user?.email?.split('@')[0] || 'User';
  const userEmail = user?.email || '';
  const userRole = user?.role || 'Academic Researcher';
  const avatarUrl = user?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250';

  const handleSignOut = async () => {
    await logout();
    onNavigate('login');
    setShowUserMenu(false);
  };

  const getPageTitle = (route: PageRoute) => {
    switch (route) {
      case 'dashboard': return 'Portfolio & AI Dashboard';
      case 'stock-details': return 'Stock Analysis & Market Depth';
      case 'portfolio': return 'Portfolio Asset Allocation';
      case 'prediction': return 'AI Stock Price Prediction Engine';
      case 'risk-analysis': return 'Portfolio Risk & Stress Analysis';
      case 'watchlist': return 'Tracked Stocks Watchlist';
      case 'profile': return 'User Account & Model Preferences';
      default: return 'FinAI System';
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200/80 px-4 sm:px-6 h-16 flex items-center justify-between shadow-2xs">
      {/* Left side: Mobile menu toggle + Page title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileSidebar}
          className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
          aria-label="Open sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <h1 className="font-bold text-slate-900 text-lg md:text-xl tracking-tight flex items-center gap-2">
            {getPageTitle(currentRoute)}
          </h1>
        </div>
      </div>

      {/* Right side: Global Search, AI Status, Notifications & User Avatar */}
      <div className="flex items-center gap-3">
        {/* Quick Search Input */}
        <div className="hidden md:flex items-center relative w-64">
          <Search className="w-4 h-4 absolute left-3 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search symbol (e.g. RELIANCE, TCS)..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-100/80 border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
          />
        </div>

        {/* AI System Status Badge */}
        <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200/80 rounded-full text-xs font-semibold">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>AI Engine Active</span>
        </div>

        {/* Notifications Dropdown Toggle */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowUserMenu(false);
            }}
            className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 relative transition-colors"
            title="Notifications"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-blue-600 ring-2 ring-white" />
          </button>

          {/* Notifications Panel */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-200 py-3 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="px-4 pb-2 border-b border-slate-100 flex items-center justify-between">
                <span className="font-bold text-slate-900 text-xs uppercase tracking-wider">AI Signals & Alerts</span>
                <span className="text-[10px] bg-blue-50 text-blue-600 font-bold px-1.5 py-0.5 rounded">2 New</span>
              </div>
              <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
                <div className="p-3 hover:bg-slate-50 transition-colors cursor-pointer">
                  <div className="flex items-center gap-2 mb-1">
                    <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                    <span className="font-semibold text-slate-900 text-xs">NVDA Price Prediction Updated</span>
                  </div>
                  <p className="text-xs text-slate-500 leading-snug">LSTM Model confidence score increased to 92% (Bullish target ₹1,450).</p>
                  <span className="text-[10px] text-slate-400 mt-1 block">5 minutes ago</span>
                </div>
                <div className="p-3 hover:bg-slate-50 transition-colors cursor-pointer">
                  <div className="flex items-center gap-2 mb-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="font-semibold text-slate-900 text-xs">Portfolio Rebalanced</span>
                  </div>
                  <p className="text-xs text-slate-500 leading-snug">Optimal weight reallocation suggested to minimize Sharpe ratio variance.</p>
                  <span className="text-[10px] text-slate-400 mt-1 block">1 hour ago</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* User Profile Menu */}
        <div className="relative">
          <button
            onClick={() => {
              setShowUserMenu(!showUserMenu);
              setShowNotifications(false);
            }}
            className="flex items-center gap-2.5 p-1 rounded-xl hover:bg-slate-100 transition-colors"
          >
            <img
              src={avatarUrl}
              alt={userName}
              className="w-8 h-8 rounded-full object-cover ring-2 ring-blue-500/30"
            />
            <div className="hidden sm:block text-left">
              <p className="text-xs font-bold text-slate-900 leading-none">{userName}</p>
              <p className="text-[10px] text-slate-500 font-medium leading-tight mt-0.5">{userRole}</p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {/* User Dropdown */}
          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50">
              <div className="px-4 py-2 border-b border-slate-100">
                <p className="font-bold text-slate-900 text-xs">{userName}</p>
                <p className="text-xs text-slate-500 truncate">{userEmail}</p>
              </div>
              <button
                onClick={() => {
                  onNavigate('profile');
                  setShowUserMenu(false);
                }}
                className="w-full flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <User className="w-4 h-4 text-slate-400" />
                <span>My Profile & Settings</span>
              </button>
              <div className="border-t border-slate-100 my-1" />
              <button
                onClick={handleSignOut}
                className="w-full flex items-center gap-2 px-4 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors"
              >
                <LogOut className="w-4 h-4 text-rose-500" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

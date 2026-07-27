/**
 * @file components/layout/Sidebar.tsx
 * Sidebar navigation for internal dashboard views with responsive drawer support.
 */

import React from 'react';
import {
  LayoutDashboard,
  LineChart,
  PieChart,
  BrainCircuit,
  ShieldAlert,
  Eye,
  User,
  LogOut,
  X,
  ChevronLeft,
  ChevronRight,
  Home
} from 'lucide-react';
import { PageRoute } from '../../types';
import { useAuth } from '../../contexts/AuthContext';

interface SidebarProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
  isOpen: boolean;
  onCloseMobile: () => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentRoute,
  onNavigate,
  isOpen,
  onCloseMobile,
  isCollapsed,
  onToggleCollapse,
}) => {
  const { logout } = useAuth();
  const navItems = [
    { id: 'dashboard' as PageRoute, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'stock-details' as PageRoute, label: 'Stock Details', icon: LineChart, badge: 'Phase 1' },
    { id: 'portfolio' as PageRoute, label: 'Portfolio Allocation', icon: PieChart, badge: 'Phase 1' },
    { id: 'prediction' as PageRoute, label: 'AI Prediction', icon: BrainCircuit, badge: 'AI' },
    { id: 'risk-analysis' as PageRoute, label: 'Risk Analysis', icon: ShieldAlert, badge: 'Phase 1' },
    { id: 'watchlist' as PageRoute, label: 'Watchlist', icon: Eye, badge: '5' },
    { id: 'profile' as PageRoute, label: 'Profile & Settings', icon: User },
  ];

  return (
    <>
      {/* Backdrop overlay for mobile drawer */}
      {isOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-2xs lg:hidden transition-opacity"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 bg-[#0F172A] text-slate-300 flex flex-col transition-all duration-300 border-r border-slate-800 shadow-xl ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${isCollapsed ? 'lg:w-20' : 'lg:w-64'} w-64`}
      >
        {/* Header Branding */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800 shrink-0">
          <div 
            onClick={() => {
              onNavigate('landing');
              onCloseMobile();
            }}
            className="flex items-center gap-3 cursor-pointer overflow-hidden"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shrink-0 shadow-md shadow-blue-500/20">
              <BrainCircuit className="w-6 h-6" />
            </div>
            {!isCollapsed && (
              <div className="whitespace-nowrap">
                <h1 className="font-bold text-white text-base tracking-tight leading-none">FinAI System</h1>
                <span className="text-[10px] text-sky-400 font-medium">Major Project Phase 1</span>
              </div>
            )}
          </div>

          {/* Close button for mobile */}
          <button
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Section */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          <div className="px-3 pb-2">
            {!isCollapsed && (
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Core Modules
              </p>
            )}
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentRoute === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onNavigate(item.id);
                  onCloseMobile();
                }}
                title={isCollapsed ? item.label : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all duration-150 group relative ${
                  isActive
                    ? 'bg-blue-600 text-white font-semibold shadow-md shadow-blue-600/30'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
                }`}
              >
                <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'}`} />
                {!isCollapsed && (
                  <span className="truncate flex-1 text-left">{item.label}</span>
                )}
                {!isCollapsed && item.badge && (
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      isActive
                        ? 'bg-blue-700 text-white'
                        : item.badge === 'AI'
                        ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                        : 'bg-slate-800 text-slate-400 border border-slate-700'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          <div className="pt-4 px-3">
            <div className="border-t border-slate-800/80 my-2" />
          </div>

          {/* Quick Return to Landing Page */}
          <button
            onClick={() => {
              onNavigate('landing');
              onCloseMobile();
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors"
          >
            <Home className="w-5 h-5 text-slate-400 shrink-0" />
            {!isCollapsed && <span className="truncate">Public Landing Page</span>}
          </button>
        </div>

        {/* Footer Area with Collapse Toggle & User logout prompt */}
        <div className="p-3 border-t border-slate-800 bg-slate-950/40 shrink-0 space-y-2">
          {/* Collapse Toggle for Desktop */}
          <button
            onClick={onToggleCollapse}
            className="hidden lg:flex w-full items-center justify-center p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors"
            title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          >
            {isCollapsed ? <ChevronRight className="w-5 h-5" /> : <div className="flex items-center gap-2 text-xs font-medium"><ChevronLeft className="w-4 h-4" /> <span>Collapse Menu</span></div>}
          </button>

          {/* Logout Action */}
          <button
            onClick={async () => {
              await logout();
              onNavigate('login');
              onCloseMobile();
            }}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-rose-400 hover:bg-rose-500/10 text-xs font-medium transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!isCollapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>
    </>
  );
};

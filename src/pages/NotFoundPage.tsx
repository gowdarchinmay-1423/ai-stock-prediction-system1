/**
 * @file pages/NotFoundPage.tsx
 * Professional 404 Not Found Page for missing routes or fallback links.
 */

import React from 'react';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { Button } from '../components/ui/Button';
import { PageRoute } from '../types';
import { BrainCircuit, Home, LayoutDashboard, AlertCircle, ArrowLeft } from 'lucide-react';

interface Props {
  onNavigate: (route: PageRoute) => void;
}

export const NotFoundPage: React.FC<Props> = ({ onNavigate }) => {
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-between font-sans">
      <Header currentRoute="404" onNavigate={onNavigate} />

      <div className="flex-1 flex items-center justify-center p-6 my-12">
        <div className="max-w-lg w-full text-center space-y-6 bg-white p-8 sm:p-10 rounded-3xl border border-slate-200/90 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-rose-500 via-amber-500 to-blue-600" />

          <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 border border-rose-200 flex items-center justify-center mx-auto shadow-sm">
            <AlertCircle className="w-9 h-9" />
          </div>

          <div>
            <span className="text-xs font-mono font-bold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-full border border-rose-200">
              404 ERROR
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-3">Page Not Found</h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-2 max-w-sm mx-auto leading-relaxed">
              The requested FinAI route or resource does not exist in Phase 1 frontend navigation.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Button
              variant="primary"
              size="md"
              onClick={() => onNavigate('dashboard')}
              icon={<LayoutDashboard className="w-4 h-4" />}
            >
              Main Dashboard
            </Button>
            <Button
              variant="outline"
              size="md"
              onClick={() => onNavigate('landing')}
              icon={<Home className="w-4 h-4" />}
            >
              Back to Landing
            </Button>
          </div>
        </div>
      </div>

      <Footer onNavigate={onNavigate} />
    </div>
  );
};

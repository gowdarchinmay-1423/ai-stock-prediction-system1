/**
 * @file components/common/LoadingComponent.tsx
 * Reusable Production Loading Indicator & Skeleton Loader.
 */

import React from 'react';
import { Loader2, BrainCircuit } from 'lucide-react';

interface LoadingComponentProps {
  message?: string;
  fullScreen?: boolean;
}

export const LoadingComponent: React.FC<LoadingComponentProps> = ({
  message = 'Loading FinAI Engine...',
  fullScreen = false,
}) => {
  const content = (
    <div className="flex flex-col items-center justify-center p-8 space-y-4 text-center">
      <div className="relative flex items-center justify-center">
        <div className="w-12 h-12 rounded-2xl bg-blue-600/10 text-blue-600 flex items-center justify-center animate-pulse">
          <BrainCircuit className="w-7 h-7" />
        </div>
        <Loader2 className="w-16 h-16 text-blue-600 animate-spin absolute -inset-2" />
      </div>
      <div>
        <h4 className="text-sm font-bold text-slate-800">{message}</h4>
        <p className="text-xs text-slate-500 mt-0.5">FinTech Architecture • Initializing Module</p>
      </div>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        {content}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-xs my-4">
      {content}
    </div>
  );
};

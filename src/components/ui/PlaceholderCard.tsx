/**
 * @file components/ui/PlaceholderCard.tsx
 * Reusable clean UI placeholder component with module status, Phase 1 UI feature cards, and mock layout previews.
 */

import React from 'react';

interface PlaceholderCardProps {
  title: string;
  description: string;
  category: string;
  icon: React.ReactNode;
  children?: React.ReactNode;
}

export const PlaceholderCard: React.FC<PlaceholderCardProps> = ({
  title,
  description,
  category,
  icon,
  children,
}) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-6 md:p-8 shadow-xs relative overflow-hidden">
      {/* Decorative gradient top accent line */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#2563EB] via-[#38BDF8] to-[#0F172A]" />

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 pb-6 border-b border-slate-100">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-[#2563EB] rounded-xl border border-blue-100 shadow-xs">
            {icon}
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-semibold text-[#2563EB] tracking-wider uppercase bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100/60">
                {category}
              </span>
              <span className="text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
                Phase 1 UI Ready
              </span>
            </div>
            <h2 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight">{title}</h2>
          </div>
        </div>
      </div>

      <p className="text-slate-600 text-sm md:text-base leading-relaxed mb-6">
        {description}
      </p>

      {/* Children content (charts, tables, parameters) */}
      {children}
    </div>
  );
};

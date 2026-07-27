/**
 * @file components/illustrations/PortfolioAllocationIllustration.tsx
 * Vector & Framer Motion illustration for Markowitz Efficient Frontier & Portfolio Optimization.
 */

import React from 'react';
import { motion } from 'motion/react';
import { PieChart, Layers, ShieldCheck, ArrowUpRight } from 'lucide-react';

export const PortfolioAllocationIllustration: React.FC = () => {
  return (
    <div className="relative w-full h-72 md:h-80 bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 rounded-2xl p-6 overflow-hidden flex flex-col justify-between border border-slate-700/80 shadow-xl">
      {/* Grid Pattern */}
      <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#38BDF8_1px,transparent_1px),linear-gradient(to_bottom,#38BDF8_1px,transparent_1px)] bg-[size:20px_20px]" />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-2 px-3 py-1 bg-sky-500/20 rounded-full border border-sky-400/30 text-sky-300 text-xs font-mono">
          <PieChart className="w-4 h-4 text-sky-400" />
          <span>Markowitz Allocation Engine</span>
        </div>
        <div className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-500/20 text-emerald-300 rounded-lg text-xs font-semibold border border-emerald-500/30">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Max Sharpe Ratio</span>
        </div>
      </div>

      {/* Visual Pie Donut & Frontier Curve */}
      <div className="relative z-10 my-auto flex items-center justify-around gap-4 py-2">
        {/* Animated Allocation Donut Ring */}
        <div className="relative w-28 h-28 flex items-center justify-center shrink-0">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
            <path
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              stroke="#1E293B"
              strokeWidth="3.8"
            />
            {/* Tech 45% */}
            <motion.path
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              stroke="#2563EB"
              strokeWidth="4"
              strokeDasharray="45, 100"
              initial={{ strokeDashoffset: 100 }}
              animate={{ strokeDashoffset: 0 }}
              transition={{ duration: 1.5 }}
            />
            {/* AI Semi 25% */}
            <motion.path
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="4"
              strokeDasharray="25, 100"
              strokeDashoffset="-45"
            />
            {/* Index 15% */}
            <motion.path
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              stroke="#10B981"
              strokeWidth="4"
              strokeDasharray="15, 100"
              strokeDashoffset="-70"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-xs font-extrabold text-white">45%</span>
            <span className="text-[9px] text-slate-400">Tech ETF</span>
          </div>
        </div>

        {/* Breakdown Legend */}
        <div className="space-y-1.5 text-xs text-slate-300 font-medium">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
            <span>Tech Giants (45%)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-400" />
            <span>AI Semiconductors (25%)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span>Index Funds (15%)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-500" />
            <span>Cash Reserve (10%)</span>
          </div>
        </div>
      </div>

      {/* Footer Optimization Stat */}
      <div className="relative z-10 flex items-center justify-between bg-slate-800/80 backdrop-blur-md rounded-xl p-3 border border-slate-700/60 text-xs">
        <div className="flex items-center gap-2 text-slate-300">
          <Layers className="w-4 h-4 text-sky-400" />
          <span>Sharpe Optimization Score: <strong className="text-white">2.14</strong></span>
        </div>
        <div className="flex items-center gap-1 text-emerald-400 font-bold">
          <span>+23.7% Annual Return</span>
          <ArrowUpRight className="w-4 h-4" />
        </div>
      </div>
    </div>
  );
};

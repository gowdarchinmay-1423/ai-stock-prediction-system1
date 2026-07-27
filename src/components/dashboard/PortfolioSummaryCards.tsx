/**
 * @file components/dashboard/PortfolioSummaryCards.tsx
 * Top metric cards displaying Total Portfolio Value, Overall Returns, AI Projected Return, and Risk Score.
 */

import React from 'react';
import { DollarSign, TrendingUp, Sparkles, ShieldCheck, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { PortfolioSummary } from '../../types';

interface Props {
  summary: PortfolioSummary;
}

export const PortfolioSummaryCards: React.FC<Props> = ({ summary }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 1. Total Portfolio Value */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:border-blue-300 transition-all">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Portfolio Value</span>
          <div className="p-2 bg-blue-50 text-[#2563EB] rounded-xl border border-blue-100">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>
        <p className="text-2xl lg:text-3xl font-extrabold text-slate-900 tracking-tight">
          ${summary.totalValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
        </p>
        <div className="flex items-center gap-1.5 mt-2 text-xs font-semibold text-emerald-600">
          <ArrowUpRight className="w-4 h-4" />
          <span>+${summary.dailyChange.toLocaleString()} ({summary.dailyChangePercent}%) Today</span>
        </div>
      </div>

      {/* 2. Overall Profit / Loss */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:border-blue-300 transition-all">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Overall Profit / Return</span>
          <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-100">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>
        <p className="text-2xl lg:text-3xl font-extrabold text-emerald-600 tracking-tight">
          +${summary.totalGain.toLocaleString('en-US', { minimumFractionDigits: 2 })}
        </p>
        <div className="flex items-center gap-1.5 mt-2 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md inline-flex border border-emerald-200/60">
          <span>+{summary.totalGainPercent}% Total Cumulative Gain</span>
        </div>
      </div>

      {/* 3. AI Projected Annual Return */}
      <div className="bg-gradient-to-br from-[#0F172A] to-slate-900 text-white rounded-2xl p-5 shadow-md border border-slate-800 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-3 opacity-10">
          <Sparkles className="w-20 h-20 text-sky-400" />
        </div>
        <div className="flex items-center justify-between mb-2 relative z-10">
          <span className="text-xs font-semibold uppercase tracking-wider text-sky-300">AI Projected Annual Return</span>
          <div className="p-2 bg-sky-500/20 text-sky-300 rounded-xl border border-sky-400/30">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
        </div>
        <p className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight relative z-10">
          +{summary.aiPredictedAnnualReturn}% <span className="text-xs text-sky-300 font-normal">p.a.</span>
        </p>
        <p className="text-[11px] text-slate-400 mt-2 relative z-10">
          Based on LSTM Transformer Optimization Model
        </p>
      </div>

      {/* 4. Portfolio Risk Score */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:border-blue-300 transition-all">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Risk Metric Score</span>
          <div className="p-2 bg-amber-50 text-amber-600 rounded-xl border border-amber-100">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <p className="text-2xl lg:text-3xl font-extrabold text-slate-900 tracking-tight">
            {summary.riskScore}<span className="text-sm font-semibold text-slate-400">/100</span>
          </p>
          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
            Moderate
          </span>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-2 mt-3 overflow-hidden">
          <div className="bg-gradient-to-r from-emerald-500 via-amber-500 to-rose-500 h-2 rounded-full w-[34%]" />
        </div>
      </div>
    </div>
  );
};

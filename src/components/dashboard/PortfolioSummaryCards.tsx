/**
 * @file components/dashboard/PortfolioSummaryCards.tsx
 * Top metric cards displaying Total Portfolio Value, Overall Returns, AI Projected Return, and Risk Score.
 * Displays clean empty state when user has no active portfolio positions.
 */

import React from 'react';
import { DollarSign, TrendingUp, Sparkles, ShieldCheck, ArrowUpRight, ArrowDownRight, Briefcase, Plus } from 'lucide-react';
import { PortfolioSummary, PageRoute } from '../../types';
import { formatCurrency } from '../../utils/formatters';

interface Props {
  summary: PortfolioSummary | null;
  isLoading?: boolean;
  onNavigate?: (route: PageRoute) => void;
}

export const PortfolioSummaryCards: React.FC<Props> = ({ summary, isLoading, onNavigate }) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs animate-pulse h-32">
            <div className="h-4 bg-slate-200 rounded w-1/3 mb-3" />
            <div className="h-7 bg-slate-200 rounded w-2/3 mb-2" />
            <div className="h-3 bg-slate-200 rounded w-1/2" />
          </div>
        ))}
      </div>
    );
  }

  // When no portfolio summary or zero positions exist
  if (!summary || (summary.totalValue === 0 && summary.totalGain === 0)) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl border border-blue-100 shrink-0">
            <Briefcase className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold text-slate-900 text-sm">No portfolio positions yet</h4>
            <p className="text-xs text-slate-500 mt-0.5">
              Add holdings to view real-time portfolio performance, returns, and AI projections.
            </p>
          </div>
        </div>
        {onNavigate && (
          <button
            onClick={() => onNavigate('portfolio')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700 text-xs font-bold transition-colors shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Holdings
          </button>
        )}
      </div>
    );
  }

  const isDailyPositive = summary.dailyChange >= 0;
  const isGainPositive = summary.totalGain >= 0;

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
          {formatCurrency(summary.totalValue)}
        </p>
        <div
          className={`flex items-center gap-1.5 mt-2 text-xs font-semibold ${
            isDailyPositive ? 'text-emerald-600' : 'text-rose-600'
          }`}
        >
          {isDailyPositive ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
          <span>
            {isDailyPositive ? '+' : ''}{formatCurrency(summary.dailyChange)} ({summary.dailyChangePercent}%) Today
          </span>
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
        <p
          className={`text-2xl lg:text-3xl font-extrabold tracking-tight ${
            isGainPositive ? 'text-emerald-600' : 'text-rose-600'
          }`}
        >
          {isGainPositive ? '+' : ''}{formatCurrency(summary.totalGain)}
        </p>
        <div
          className={`flex items-center gap-1.5 mt-2 text-xs font-semibold px-2 py-0.5 rounded-md inline-flex border ${
            isGainPositive
              ? 'text-emerald-700 bg-emerald-50 border-emerald-200/60'
              : 'text-rose-700 bg-rose-50 border-rose-200/60'
          }`}
        >
          <span>{isGainPositive ? '+' : ''}{summary.totalGainPercent}% Total Cumulative Gain</span>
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
          Based on Custom LSTM Neural Network Model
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
            {summary.riskScore <= 35 ? 'Conservative' : summary.riskScore <= 65 ? 'Moderate' : 'Aggressive'}
          </span>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-2 mt-3 overflow-hidden">
          <div
            className="bg-gradient-to-r from-emerald-500 via-amber-500 to-rose-500 h-2 rounded-full transition-all"
            style={{ width: `${Math.min(100, Math.max(5, summary.riskScore))}%` }}
          />
        </div>
      </div>
    </div>
  );
};

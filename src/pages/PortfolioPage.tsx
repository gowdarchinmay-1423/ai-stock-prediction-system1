/**
 * @file pages/PortfolioPage.tsx
 * Portfolio Allocation Page UI Placeholder featuring Markowitz sector breakdown, asset weights, and rebalancing options.
 */

import React from 'react';
import { AppLayout } from '../components/layout/AppLayout';
import { PlaceholderCard } from '../components/ui/PlaceholderCard';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { PageRoute } from '../types';
import { MOCK_PORTFOLIO_ALLOCATION_DATA, MOCK_PORTFOLIO_SUMMARY } from '../constants/mockData';
import { PieChart, Layers, RefreshCw, CheckCircle2, ShieldCheck, ArrowRight } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

interface Props {
  onNavigate: (route: PageRoute) => void;
}

export const PortfolioPage: React.FC<Props> = ({ onNavigate }) => {
  return (
    <AppLayout currentRoute="portfolio" onNavigate={onNavigate}>
      <PlaceholderCard
        title="Portfolio Asset Allocation & Rebalancing"
        category="Portfolio Management Module"
        description="Markowitz mean-variance portfolio allocation interface. Automatically computes optimal sector weights to maximize expected returns for a given risk tolerance level."
        icon={<PieChart className="w-6 h-6" />}
      >
        {/* Top Metric Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <span className="text-xs text-slate-500 font-semibold uppercase">Total Capital Allocated</span>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">{formatCurrency(MOCK_PORTFOLIO_SUMMARY.totalValue)}</p>
          </div>
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <span className="text-xs text-slate-500 font-semibold uppercase">Target Sharpe Ratio</span>
            <p className="text-2xl font-extrabold text-[#2563EB] mt-1">2.14 Maximized</p>
          </div>
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <span className="text-xs text-slate-500 font-semibold uppercase">Sector Diversification Score</span>
            <p className="text-2xl font-extrabold text-emerald-600 mt-1">88 / 100</p>
          </div>
        </div>

        {/* Sector Allocation Breakdown Table & Visual Bar */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 mb-6">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-slate-900 text-sm">Sector Allocation Weights</h4>
            <Button variant="outline" size="sm" icon={<RefreshCw className="w-4 h-4 text-blue-600" />}>
              Auto-Rebalance Portfolio
            </Button>
          </div>

          {/* Allocation Progress Bar */}
          <div className="w-full h-4 rounded-full overflow-hidden flex bg-slate-100">
            {MOCK_PORTFOLIO_ALLOCATION_DATA.map((item) => (
              <div
                key={item.name}
                style={{ width: `${item.value}%`, backgroundColor: item.color }}
                className="h-full transition-all duration-300"
                title={`${item.name}: ${item.value}%`}
              />
            ))}
          </div>

          <div className="divide-y divide-slate-100">
            {MOCK_PORTFOLIO_ALLOCATION_DATA.map((item) => (
              <div key={item.name} className="py-3 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                  <span className="font-bold text-slate-800">{item.name}</span>
                </div>
                <div className="flex items-center gap-6">
                  <span className="text-slate-500 font-mono">{formatCurrency((MOCK_PORTFOLIO_SUMMARY.totalValue * item.value) / 100)}</span>
                  <span className="font-extrabold text-slate-900 w-12 text-right">{item.value}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AI Rebalancing Recommendation Callout */}
        <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-emerald-900">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
            <span><strong>Optimal Rebalance State:</strong> Your current holdings align within 1.2% of the AI Markowitz Efficient Frontier target weights.</span>
          </div>
          <Button variant="primary" size="sm" onClick={() => onNavigate('risk-analysis')}>
            View Risk Analysis
          </Button>
        </div>
      </PlaceholderCard>
    </AppLayout>
  );
};

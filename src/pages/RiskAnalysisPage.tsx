/**
 * @file pages/RiskAnalysisPage.tsx
 * Portfolio Risk & Stress Analysis Page UI Placeholder featuring Sharpe ratio, Beta, VaR, and Drawdown risk gauges.
 */

import React from 'react';
import { AppLayout } from '../components/layout/AppLayout';
import { PlaceholderCard } from '../components/ui/PlaceholderCard';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { PageRoute } from '../types';
import { MOCK_RISK_METRICS } from '../constants/mockData';
import { ShieldAlert, Activity, AlertTriangle, TrendingDown, CheckCircle2, ShieldCheck } from 'lucide-react';

interface Props {
  onNavigate: (route: PageRoute) => void;
}

export const RiskAnalysisPage: React.FC<Props> = ({ onNavigate }) => {
  return (
    <AppLayout currentRoute="risk-analysis" onNavigate={onNavigate}>
      <PlaceholderCard
        title="Portfolio Risk & Stress Analysis Engine"
        category="Risk Management Module"
        description="Quantitative risk assessment suite. Evaluates portfolio variance, downside volatility, Value at Risk (VaR 95%), and historical crisis stress scenarios."
        icon={<ShieldAlert className="w-6 h-6" />}
      >
        {/* Core Risk Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {MOCK_RISK_METRICS.map((m) => (
            <div key={m.title} className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-2xs space-y-2">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{m.title}</span>
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-extrabold text-slate-900">{m.value}</span>
                <span className="text-xs text-slate-400 font-mono">Benchmark: {m.benchmark}</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-tight pt-1">{m.description}</p>
            </div>
          ))}
        </div>

        {/* Stress Testing Scenarios */}
        <div className="bg-slate-900 text-white p-6 rounded-2xl mb-6 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-400" />
              <h4 className="font-bold text-white text-base">Historical Stress Test Simulation</h4>
            </div>
            <span className="text-xs font-semibold text-sky-300 bg-sky-500/20 px-2.5 py-1 rounded-full border border-sky-400/30">
              Monte Carlo Model
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-800 border border-slate-700 space-y-2">
              <span className="font-bold text-amber-300 block text-sm">Tech Market Shock (-15%)</span>
              <p className="text-slate-400">Simulated portfolio drawdown: <strong className="text-rose-400">-6.2%</strong> (Hedging buffer active).</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-800 border border-slate-700 space-y-2">
              <span className="font-bold text-sky-300 block text-sm">Interest Rate Hike (+50 bps)</span>
              <p className="text-slate-400">Simulated portfolio drawdown: <strong className="text-amber-300">-2.8%</strong> (Protected by cash reserves).</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-800 border border-slate-700 space-y-2">
              <span className="font-bold text-emerald-300 block text-sm">Bull Rally Expansion</span>
              <p className="text-slate-400">Simulated portfolio upside: <strong className="text-emerald-400">+18.4%</strong> (High upside capture ratio).</p>
            </div>
          </div>
        </div>

        {/* Phase 1 Action Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-slate-100 rounded-xl border border-slate-200">
          <div className="flex items-center gap-2 text-xs text-slate-700 font-medium">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>Overall Risk Level: <strong>Moderate Risk Profile (Score 34/100)</strong></span>
          </div>
          <Button variant="primary" size="sm" onClick={() => onNavigate('portfolio')}>
            Adjust Portfolio Weights
          </Button>
        </div>
      </PlaceholderCard>
    </AppLayout>
  );
};

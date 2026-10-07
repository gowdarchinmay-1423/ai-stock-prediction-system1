/**
 * @file pages/PortfolioPage.tsx
 * Real Portfolio Asset Allocation & Markowitz Mean-Variance Optimization Page.
 * Integrates directly with POST /api/v1/portfolio/optimize using the user's Watchlist stocks,
 * real market historical data, and LSTM neural expected return forecasts.
 */

import React, { useState, useEffect, useCallback } from 'react';
import { AppLayout } from '../components/layout/AppLayout';
import { PlaceholderCard } from '../components/ui/PlaceholderCard';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import {
  PageRoute,
  StockItem,
  PortfolioRiskProfile,
  RealPortfolioOptimizationResponse,
} from '../types';
import portfolioService from '../services/portfolioService';
import watchlistRepository from '../services/db/watchlistRepository';
import { useAuth } from '../contexts/AuthContext';
import {
  PieChart,
  ShieldCheck,
  ArrowRight,
  AlertCircle,
  AlertTriangle,
  Info,
  Sparkles,
  Loader2,
  Lock,
  Layers,
  CheckCircle2,
} from 'lucide-react';
import { formatCurrency, formatPercent } from '../utils/formatters';

interface Props {
  onNavigate: (route: PageRoute) => void;
}

const ALLOCATION_COLORS = [
  '#2563EB', // Blue
  '#0EA5E9', // Sky
  '#10B981', // Emerald
  '#8B5CF6', // Purple
  '#F59E0B', // Amber
  '#EC4899', // Pink
  '#14B8A6', // Teal
  '#6366F1', // Indigo
  '#F97316', // Orange
  '#84CC16', // Lime
];

export const PortfolioPage: React.FC<Props> = ({ onNavigate }) => {
  const { user, isLoading: isAuthLoading } = useAuth();

  // Watchlist state
  const [watchlist, setWatchlist] = useState<StockItem[]>([]);
  const [isLoadingWatchlist, setIsLoadingWatchlist] = useState<boolean>(true);
  const [watchlistError, setWatchlistError] = useState<string | null>(null);

  // User input controls
  const [capital, setCapital] = useState<number>(100000);
  const [riskProfile, setRiskProfile] = useState<PortfolioRiskProfile>('moderate');

  // Optimization state
  const [isOptimizing, setIsOptimizing] = useState<boolean>(false);
  const [optimizationError, setOptimizationError] = useState<string | null>(null);
  const [optimizationResult, setOptimizationResult] = useState<RealPortfolioOptimizationResponse | null>(null);

  // 1. Fetch user's Watchlist on mount or when user changes
  const loadWatchlist = useCallback(async () => {
    if (!user?.id) {
      setIsLoadingWatchlist(false);
      return;
    }

    try {
      setIsLoadingWatchlist(true);
      setWatchlistError(null);
      const items = await watchlistRepository.getWatchlist(user.id);
      setWatchlist(items);
    } catch (err: any) {
      console.error('[Portfolio] Error loading watchlist:', err);
      setWatchlistError(err?.message || 'Failed to load watchlist stocks.');
    } finally {
      setIsLoadingWatchlist(false);
    }
  }, [user?.id]);

  useEffect(() => {
    if (!isAuthLoading) {
      loadWatchlist();
    }
  }, [isAuthLoading, loadWatchlist]);

  // Candidate symbols from Watchlist
  const candidateSymbols = watchlist.map((item) => item.symbol.toUpperCase());

  // 2. Execute Real Markowitz Optimization via backend service
  const handleOptimize = async () => {
    if (candidateSymbols.length < 2) return;
    if (capital <= 0 || isNaN(capital)) return;

    try {
      setIsOptimizing(true);
      setOptimizationError(null);

      const response = await portfolioService.optimizePortfolio({
        capital,
        risk_profile: riskProfile,
        symbols: candidateSymbols,
      });

      if (response && response.status === 'SUCCESS') {
        setOptimizationResult(response);
        try {
          sessionStorage.setItem('finai_latest_optimized_portfolio', JSON.stringify(response));
        } catch (storageErr) {
          console.warn('[Portfolio] Failed to save optimization to sessionStorage:', storageErr);
        }
      } else {
        setOptimizationError(response?.message || 'Backend returned an unexpected optimization status.');
      }
    } catch (err: any) {
      console.error('[Portfolio] Optimization failed:', err);
      setOptimizationError(
        err?.message || 'An error occurred while connecting to the portfolio optimization backend.'
      );
    } finally {
      setIsOptimizing(false);
    }
  };

  return (
    <AppLayout currentRoute="portfolio" onNavigate={onNavigate}>
      <PlaceholderCard
        title="Portfolio Asset Allocation & Rebalancing"
        category="Portfolio Management Module"
        description="Markowitz mean-variance portfolio allocation interface. Automatically computes optimal asset weights to maximize expected returns for your risk preference using real historical data and LSTM neural forecasts."
        icon={<PieChart className="w-6 h-6" />}
      >
        {/* ========================================================= */}
        {/* SECTION 1: WATCHLIST CANDIDATE UNIVERSE                   */}
        {/* ========================================================= */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Layers className="w-4 h-4 text-blue-600" />
                Portfolio Candidates
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Assets selected from your real Watchlist. Manual percentage weighting is disabled; weights are determined mathematically by the Markowitz optimization engine.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-slate-700 shadow-2xs">
                {candidateSymbols.length} {candidateSymbols.length === 1 ? 'Stock' : 'Stocks'} in Universe
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onNavigate('watchlist')}
                className="text-xs"
              >
                Manage Watchlist
              </Button>
            </div>
          </div>

          {/* Watchlist Loading State */}
          {isLoadingWatchlist ? (
            <div className="flex items-center gap-2 py-4 text-xs text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
              <span>Loading your Watchlist stocks...</span>
            </div>
          ) : watchlistError ? (
            <div className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{watchlistError}</span>
            </div>
          ) : candidateSymbols.length === 0 ? (
            /* Empty Watchlist */
            <div className="bg-white border border-dashed border-slate-300 rounded-xl p-6 text-center">
              <AlertCircle className="w-8 h-8 text-amber-500 mx-auto mb-2" />
              <h4 className="text-sm font-bold text-slate-800">No stocks in your Watchlist.</h4>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                Add stocks to your Watchlist before optimizing a portfolio. The Markowitz engine needs your tracked stocks to form an asset universe.
              </p>
              <Button
                variant="primary"
                size="sm"
                className="mt-4"
                onClick={() => onNavigate('watchlist')}
              >
                Go to Watchlist
              </Button>
            </div>
          ) : candidateSymbols.length === 1 ? (
            /* Single Stock Watchlist */
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1.5 bg-blue-100 text-blue-800 border border-blue-200 font-mono font-bold text-xs rounded-lg shadow-2xs">
                  {candidateSymbols[0]}
                </span>
              </div>
              <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800">
                <Info className="w-4 h-4 shrink-0 text-amber-600" />
                <span>
                  Add at least 2 stocks to your Watchlist for portfolio diversification. A single asset cannot be diversified with Markowitz mean-variance optimization.
                </span>
              </div>
            </div>
          ) : (
            /* Valid Candidates */
            <div className="flex flex-wrap gap-2 pt-1">
              {watchlist.map((item) => (
                <div
                  key={item.symbol}
                  className="inline-flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs shadow-2xs"
                >
                  <span className="font-mono font-bold text-slate-900">{item.symbol}</span>
                  <span className="text-[11px] text-slate-400">({item.sector || 'Equity'})</span>
                  {item.price > 0 && (
                    <span className="text-[11px] text-slate-600 font-mono">{formatCurrency(item.price)}</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ========================================================= */}
        {/* SECTION 2: OPTIMIZATION CONFIGURATION CONTROLS            */}
        {/* ========================================================= */}
        {candidateSymbols.length >= 2 && (
          <div className="bg-white border border-slate-200 rounded-xl p-5 mb-6 space-y-4">
            <h4 className="text-sm font-bold text-slate-900">Optimization Parameters</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Investment Amount Input */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Investment Capital (INR)
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">
                    ₹
                  </span>
                  <input
                    type="number"
                    min={1000}
                    step={10000}
                    value={capital}
                    onChange={(e) => setCapital(Math.max(0, Number(e.target.value)))}
                    className="w-full pl-8 pr-4 py-2 border border-slate-300 rounded-lg text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="100000"
                  />
                </div>
                <div className="flex gap-2 mt-2">
                  {[50000, 100000, 250000, 500000].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setCapital(preset)}
                      className={`text-[11px] px-2.5 py-1 rounded-md border transition-all ${
                        capital === preset
                          ? 'bg-blue-50 border-blue-300 text-blue-700 font-bold'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {formatCurrency(preset)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Risk Preference Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Risk Preference
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'conservative', label: 'Conservative', desc: 'Lower risk, tighter caps' },
                      { id: 'moderate', label: 'Moderate', desc: 'Max Sharpe, balanced' },
                      { id: 'aggressive', label: 'Aggressive', desc: 'Higher return target' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setRiskProfile(opt.id)}
                      className={`p-2.5 rounded-lg border text-left transition-all ${
                        riskProfile === opt.id
                          ? 'bg-blue-50/80 border-blue-500 ring-1 ring-blue-500'
                          : 'bg-white border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <span className={`block text-xs font-bold ${riskProfile === opt.id ? 'text-blue-700' : 'text-slate-800'}`}>
                        {opt.label}
                      </span>
                      <span className="block text-[10px] text-slate-500 mt-0.5 leading-tight">
                        {opt.desc}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Run Button */}
            <div className="pt-2 flex items-center justify-between border-t border-slate-100">
              <span className="text-xs text-slate-500">
                Ready to optimize across <strong>{candidateSymbols.length}</strong> candidate stocks.
              </span>
              <Button
                variant="primary"
                onClick={handleOptimize}
                disabled={isOptimizing || candidateSymbols.length < 2 || capital <= 0}
                icon={
                  isOptimizing ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4 text-sky-200" />
                  )
                }
              >
                {isOptimizing ? 'Analyzing market data & LSTM forecasts...' : 'Optimize Portfolio'}
              </Button>
            </div>
          </div>
        )}

        {/* Loading Indicator Banner */}
        {isOptimizing && (
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl mb-6 flex items-center gap-3 text-xs text-blue-800 animate-pulse">
            <Loader2 className="w-5 h-5 text-blue-600 animate-spin shrink-0" />
            <div>
              <p className="font-bold">Analyzing market data and LSTM forecasts...</p>
              <p className="text-blue-600 mt-0.5">
                Computing daily returns covariance matrix, retrieving 30-day neural price forecasts, and solving Markowitz quadratic optimization.
              </p>
            </div>
          </div>
        )}

        {/* Optimization Error Banner */}
        {optimizationError && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl mb-6 flex items-start gap-3 text-xs text-rose-800">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Optimization Request Failed</p>
              <p className="mt-0.5 text-rose-700">{optimizationError}</p>
              <p className="mt-1 text-[11px] text-rose-500">
                Ensure that your backend service is running and all selected stocks have valid NSE ticker symbols.
              </p>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* SECTION 3: REAL RESULTS UI (TOP METRIC STRIP)             */}
        {/* ========================================================= */}
        {optimizationResult && (
          <>
            {/* Top Metric Strip with Explicit Time Horizons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
              {/* Total Investment */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <span className="text-[11px] text-slate-500 font-semibold uppercase tracking-wider block">
                  Total Investment
                </span>
                <p className="text-xl font-extrabold text-slate-900 mt-1">
                  {formatCurrency(optimizationResult.summary.totalCapital)}
                </p>
                <span className="text-[10px] text-slate-500 mt-1 block">Allocated Capital</span>
              </div>

              {/* 30-Day Expected Return */}
              <div className="bg-emerald-50/60 p-4 rounded-xl border border-emerald-200/80">
                <span className="text-[11px] text-emerald-700 font-semibold uppercase tracking-wider block">
                  30-Day Expected Return
                </span>
                <p className="text-xl font-extrabold text-emerald-700 mt-1">
                  {formatPercent(
                    optimizationResult.summary.expectedReturn30dPercent ??
                    optimizationResult.summary.expectedReturnPercent
                  )}
                </p>
                <span className="text-[10px] text-emerald-600 mt-1 block">30-day LSTM horizon</span>
              </div>

              {/* Annualized Expected Return */}
              <div className="bg-blue-50/60 p-4 rounded-xl border border-blue-200/80">
                <span className="text-[11px] text-blue-700 font-semibold uppercase tracking-wider block">
                  Annualized Expected Return
                </span>
                <p className="text-xl font-extrabold text-blue-700 mt-1">
                  {formatPercent(optimizationResult.summary.expectedAnnualizedReturnPercent ?? 0)}
                </p>
                <span className="text-[10px] text-blue-600 mt-1 block">Compounded annual rate</span>
              </div>

              {/* Annualized Portfolio Risk */}
              <div className="bg-amber-50/60 p-4 rounded-xl border border-amber-200/80">
                <span className="text-[11px] text-amber-700 font-semibold uppercase tracking-wider block">
                  Annualized Portfolio Risk
                </span>
                <p className="text-xl font-extrabold text-amber-800 mt-1">
                  {optimizationResult.summary.expectedVolatilityPercent.toFixed(2)}%
                </p>
                <span className="text-[10px] text-amber-600 mt-1 block">Annualized volatility (σ)</span>
              </div>

              {/* Sharpe Ratio */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <span className="text-[11px] text-slate-500 font-semibold uppercase tracking-wider block">
                  Sharpe Ratio
                </span>
                <p className="text-xl font-extrabold text-[#2563EB] mt-1">
                  {optimizationResult.summary.sharpeRatio.toFixed(2)}
                </p>
                <span className="text-[10px] text-slate-500 mt-1 block">Risk-adjusted (Rf = 6.5%)</span>
              </div>

              {/* Diversification Score */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <span className="text-[11px] text-slate-500 font-semibold uppercase tracking-wider block">
                  Diversification Score
                </span>
                <p className="text-xl font-extrabold text-emerald-600 mt-1">
                  {optimizationResult.summary.diversificationScore} / 100
                </p>
                <span className="text-[10px] text-slate-500 mt-1 block">HHI efficiency metric</span>
              </div>
            </div>

            {/* ========================================================= */}
            {/* SECTION 4: VISUAL ALLOCATION BREAKDOWN                    */}
            {/* ========================================================= */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 mb-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">Optimal Asset Allocation Weights</h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Proportional allocation computed via Markowitz Quadratic Programming. Weights sum to 100%.
                  </p>
                </div>
                {/* Auto-Rebalance (Disabled future feature, not claiming false functionality) */}
                <Button
                  variant="outline"
                  size="sm"
                  disabled
                  className="opacity-60 cursor-not-allowed text-slate-500 border-slate-200"
                  icon={<Lock className="w-3.5 h-3.5 text-slate-400" />}
                >
                  Auto-Rebalance (Coming Soon)
                </Button>
              </div>

              {/* Segmented Progress Bar */}
              <div className="w-full h-4 rounded-full overflow-hidden flex bg-slate-100 shadow-inner">
                {optimizationResult.allocations.map((item, idx) => {
                  const color = ALLOCATION_COLORS[idx % ALLOCATION_COLORS.length];
                  const pct = Math.max(0, item.weight * 100);
                  if (pct <= 0) return null;
                  return (
                    <div
                      key={item.symbol}
                      style={{ width: `${pct}%`, backgroundColor: color }}
                      className="h-full transition-all duration-300 first:rounded-l-full last:rounded-r-full"
                      title={`${item.symbol}: ${pct.toFixed(1)}%`}
                    />
                  );
                })}
              </div>

              {/* Allocation Legend Rows */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 pt-2">
                {optimizationResult.allocations.map((item, idx) => {
                  const color = ALLOCATION_COLORS[idx % ALLOCATION_COLORS.length];
                  const pct = (item.weight * 100).toFixed(1);
                  return (
                    <div
                      key={item.symbol}
                      className="p-3 bg-slate-50/70 border border-slate-200/80 rounded-lg flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className="w-3 h-3 rounded-full shrink-0 shadow-2xs"
                          style={{ backgroundColor: color }}
                        />
                        <div>
                          <span className="font-bold text-slate-900 text-xs block font-mono">
                            {item.symbol}
                          </span>
                          <span className="text-[10px] text-slate-500 block">
                            {item.sector || 'Equity'}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="font-extrabold text-slate-900 text-xs block">
                          {pct}%
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono block">
                          {formatCurrency(item.allocation)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ========================================================= */}
            {/* SECTION 5: REAL ALLOCATION TABLE                          */}
            {/* ========================================================= */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden mb-6">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <h4 className="font-bold text-slate-900 text-sm">Asset Allocation Details</h4>
                <span className="text-xs text-slate-500">
                  Source: Real FastAPI Markowitz Engine
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
                    <tr>
                      <th className="py-3 px-4">Stock</th>
                      <th className="py-3 px-4">Sector</th>
                      <th className="py-3 px-4 text-right">Weight</th>
                      <th className="py-3 px-4 text-right">Investment Amount</th>
                      <th className="py-3 px-4 text-right">30-Day Expected Return</th>
                      <th className="py-3 px-4 text-right">Current Price</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {optimizationResult.allocations.map((item, idx) => {
                      const color = ALLOCATION_COLORS[idx % ALLOCATION_COLORS.length];
                      return (
                        <tr key={item.symbol} className="hover:bg-slate-50/60 transition-colors">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <span
                                className="w-2.5 h-2.5 rounded-full shrink-0"
                                style={{ backgroundColor: color }}
                              />
                              <span className="font-bold text-slate-900 font-mono">
                                {item.symbol}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-slate-600">
                            {item.sector || 'Equity'}
                          </td>
                          <td className="py-3 px-4 text-right font-extrabold text-slate-900">
                            {(item.weight * 100).toFixed(1)}%
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-semibold text-slate-900">
                            {formatCurrency(item.allocation)}
                          </td>
                          <td className="py-3 px-4 text-right font-mono">
                            <span
                              className={`font-bold ${
                                item.expectedReturn >= 0 ? 'text-emerald-600' : 'text-rose-600'
                              }`}
                            >
                              {formatPercent(item.expectedReturn)}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-slate-600">
                            {item.currentPrice ? formatCurrency(item.currentPrice) : '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* ========================================================= */}
        {/* SECTION 6: CONCISE MARKOWITZ EXPLANATION & CALLOUT        */}
        {/* ========================================================= */}
        <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-emerald-950">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block">Markowitz Efficient Frontier Optimization:</span>
              <p className="mt-0.5 text-emerald-900">
                Portfolio allocation combines LSTM-based expected returns with historical market risk and covariance. The Markowitz optimization engine then determines portfolio weights according to the selected risk preference.
              </p>
            </div>
          </div>
          <Button
            variant="primary"
            size="sm"
            onClick={() => onNavigate('risk-analysis')}
            className="shrink-0"
          >
            View Risk Analysis
          </Button>
        </div>
      </PlaceholderCard>
    </AppLayout>
  );
};
export default PortfolioPage;

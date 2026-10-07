/**
 * @file pages/RiskAnalysisPage.tsx
 * Real Quantitative Portfolio Risk & Scenario Stress Analysis Page.
 * Evaluates the user's latest optimized portfolio using real NSE historical data,
 * NIFTY 50 benchmark covariance, 1-Day 95% Historical VaR, Maximum Drawdown, and Beta sensitivities.
 */

import React, { useState, useEffect } from 'react';
import { AppLayout } from '../components/layout/AppLayout';
import { PlaceholderCard } from '../components/ui/PlaceholderCard';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import {
  PageRoute,
  RealPortfolioOptimizationResponse,
  RealRiskAnalysisResponse,
} from '../types';
import riskService from '../services/riskService';
import { formatCurrency, formatPercent } from '../utils/formatters';
import {
  ShieldAlert,
  Activity,
  AlertTriangle,
  TrendingDown,
  TrendingUp,
  ShieldCheck,
  RefreshCw,
  PieChart,
  ArrowRight,
  Sliders,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';

interface Props {
  onNavigate: (route: PageRoute) => void;
}

export const RiskAnalysisPage: React.FC<Props> = ({ onNavigate }) => {
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [storedPortfolio, setStoredPortfolio] = useState<RealPortfolioOptimizationResponse | null>(null);
  const [riskData, setRiskData] = useState<RealRiskAnalysisResponse | null>(null);

  // Load latest optimized portfolio from sessionStorage on mount
  useEffect(() => {
    loadAndAnalyzePortfolio();
  }, []);

  const loadAndAnalyzePortfolio = async () => {
    try {
      setLoading(true);
      setError(null);

      const rawStored = sessionStorage.getItem('finai_latest_optimized_portfolio');
      if (!rawStored) {
        setStoredPortfolio(null);
        setRiskData(null);
        setLoading(false);
        return;
      }

      let parsed: RealPortfolioOptimizationResponse;
      try {
        parsed = JSON.parse(rawStored);
      } catch (parseErr) {
        sessionStorage.removeItem('finai_latest_optimized_portfolio');
        setStoredPortfolio(null);
        setRiskData(null);
        setLoading(false);
        return;
      }

      if (!parsed || !parsed.allocations || parsed.allocations.length === 0) {
        setStoredPortfolio(null);
        setRiskData(null);
        setLoading(false);
        return;
      }

      setStoredPortfolio(parsed);

      // Prepare request payload for backend risk engine
      const capital = parsed.summary?.totalCapital || 100000;
      const allocations = parsed.allocations
        .filter((a) => a.weight > 0)
        .map((a) => ({
          symbol: a.symbol,
          weight: a.weight,
        }));

      if (allocations.length === 0) {
        setError('No assets with positive weights found in the optimized portfolio.');
        setLoading(false);
        return;
      }

      const response = await riskService.analyzeRisk({
        capital,
        allocations,
      });

      if (response && response.status === 'SUCCESS') {
        setRiskData(response);
      } else {
        setError(response?.message || 'Backend returned an unexpected status during risk evaluation.');
      }
    } catch (err: any) {
      console.error('[RiskAnalysis] Error analyzing portfolio risk:', err);
      setError(
        err?.message || 'Unable to connect to the Risk Analysis backend engine. Please verify network connectivity.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout currentRoute="risk-analysis" onNavigate={onNavigate}>
      <PlaceholderCard
        title="Portfolio Risk & Stress Analysis Engine"
        category="Quantitative Risk Management"
        description="Comprehensive downside risk and stress testing suite. Evaluates portfolio variance against NIFTY 50 (^NSEI), Historical 1-Day Value at Risk (VaR 95%), maximum historical drawdown, and beta-driven scenario shocks using real NSE market data."
        icon={<ShieldAlert className="w-6 h-6" />}
      >
        {/* ========================================================= */}
        {/* CASE 1: LOADING STATE                                     */}
        {/* ========================================================= */}
        {loading && (
          <div className="py-16 text-center space-y-4 bg-slate-50 rounded-2xl border border-slate-200/80">
            <RefreshCw className="w-9 h-9 text-sky-600 animate-spin mx-auto" />
            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-800">
                Analyzing Portfolio Risk Using Historical NSE Data...
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Aligning daily return distributions against the NIFTY 50 benchmark (^NSEI), calculating historical
                1-Day 95% VaR, covariance matrix, and scenario stress tests.
              </p>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* CASE 2: EMPTY STATE (No Optimized Portfolio in Session)   */}
        {/* ========================================================= */}
        {!loading && !storedPortfolio && (
          <div className="py-14 text-center space-y-5 bg-slate-50 rounded-2xl border border-slate-200/80 p-8">
            <div className="w-14 h-14 bg-sky-100 rounded-full flex items-center justify-center mx-auto text-sky-600 shadow-2xs">
              <PieChart className="w-7 h-7" />
            </div>
            <div className="space-y-2 max-w-lg mx-auto">
              <h3 className="text-lg font-bold text-slate-800">No Optimized Portfolio Available</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Quantitative risk analysis requires an active optimized portfolio with calculated asset weights and
                capital allocation. Please generate an asset allocation in the Portfolio Allocation module first.
              </p>
            </div>
            <div>
              <Button
                variant="primary"
                size="md"
                className="gap-2"
                onClick={() => onNavigate('portfolio')}
              >
                <span>Go to Portfolio Allocation</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* CASE 3: ERROR STATE                                       */}
        {/* ========================================================= */}
        {!loading && storedPortfolio && error && (
          <div className="p-6 bg-rose-50 border border-rose-200 rounded-2xl space-y-4 mb-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
              <div className="space-y-1 flex-1">
                <h4 className="text-sm font-bold text-rose-900">Risk Analysis Failed</h4>
                <p className="text-xs text-rose-700 leading-relaxed">{error}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={loadAndAnalyzePortfolio}
                className="text-xs gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry Risk Calculation</span>
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onNavigate('portfolio')}
                className="text-xs"
              >
                Adjust Portfolio in Allocation Module
              </Button>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* CASE 4: REAL DATA-DRIVEN RISK DASHBOARD                   */}
        {/* ========================================================= */}
        {!loading && riskData && (
          <div className="space-y-6">
            {/* Context & Source Header */}
            <div className="p-4 bg-slate-900 text-white rounded-2xl border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-sky-400 font-mono">
                    Analyzed Portfolio Capital
                  </span>
                  <span className="text-[10px] bg-slate-800 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/20 font-medium">
                    Source: Real FastAPI Risk Analysis Engine
                  </span>
                </div>
                <div className="text-2xl font-black text-white">
                  {formatCurrency(riskData.capital)}
                </div>
                <p className="text-[11px] text-slate-400">
                  Evaluated across 1-Year historical trading sessions aligned with NIFTY 50 benchmark (^NSEI).
                </p>
              </div>

              {/* Analyzed Stock Weights Pills */}
              <div className="flex flex-wrap items-center gap-2 max-w-md justify-start md:justify-end">
                {riskData.analyzedHoldings && riskData.analyzedHoldings.length > 0 ? (
                  riskData.analyzedHoldings.map((h) => (
                    <span
                      key={h.symbol}
                      className="text-xs bg-slate-800/90 text-slate-200 px-2.5 py-1 rounded-lg border border-slate-700 flex items-center gap-1.5"
                    >
                      <strong className="text-white font-mono">{h.symbol}</strong>
                      <span className="text-sky-300 font-semibold font-mono">
                        {(h.weight * 100).toFixed(1)}%
                      </span>
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-400">Custom Allocation</span>
                )}
              </div>
            </div>

            {/* Core Risk Metrics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Metric 1: Sharpe Ratio */}
              <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-2xs space-y-2 hover:border-slate-300 transition-colors">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Sharpe Ratio
                  </span>
                  <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    Annualized
                  </span>
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="text-2xl font-black text-slate-900 font-mono">
                    {riskData.metrics.sharpeRatio.toFixed(2)}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    Benchmark: Rf = 6.50%
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 leading-tight pt-1">
                  Excess return per unit of portfolio volatility relative to 10-Year Indian Government Bond yield.
                </p>
              </div>

              {/* Metric 2: Portfolio Beta */}
              <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-2xs space-y-2 hover:border-slate-300 transition-colors">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Portfolio Beta
                  </span>
                  <span className="text-[10px] font-semibold text-sky-700 bg-sky-50 px-2 py-0.5 rounded-full border border-sky-200">
                    vs NIFTY 50
                  </span>
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="text-2xl font-black text-slate-900 font-mono">
                    {riskData.metrics.portfolioBeta.toFixed(2)}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    Benchmark: 1.00
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 leading-tight pt-1">
                  Relative market sensitivity. {riskData.metrics.portfolioBeta < 1.0 ? 'Less volatile than NIFTY 50 index.' : 'Amplified volatility relative to NIFTY 50.'}
                </p>
              </div>

              {/* Metric 3: Maximum Drawdown */}
              <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-2xs space-y-2 hover:border-slate-300 transition-colors">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Max Drawdown
                  </span>
                  <span className="text-[10px] font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                    1-Year Horizon
                  </span>
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="text-2xl font-black text-rose-600 font-mono">
                    {formatPercent(riskData.metrics.maxDrawdownPercent)}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    Peak-to-Trough
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 leading-tight pt-1">
                  Maximum historical cumulative decline experienced from peak over the past 252 trading sessions.
                </p>
              </div>

              {/* Metric 4: Historical 1-Day VaR (95%) */}
              <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-2xs space-y-2 hover:border-slate-300 transition-colors">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Historical 1-Day VaR (95%)
                  </span>
                  <span className="text-[10px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                    95% Confidence
                  </span>
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="text-2xl font-black text-slate-900 font-mono">
                    {formatCurrency(riskData.metrics.var95Amount)}
                  </span>
                  <span className="text-xs text-amber-600 font-mono font-bold">
                    {riskData.metrics.var95Percent.toFixed(2)}%
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 leading-tight pt-1">
                  Estimated statistical 1-day downside threshold. Exceeded in only ~5% of historical trading sessions.
                </p>
              </div>

              {/* Metric 5: Annualized Volatility */}
              <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-2xs space-y-2 hover:border-slate-300 transition-colors">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Annualized Volatility
                  </span>
                  <span className="text-[10px] font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-200">
                    Std Dev (σ)
                  </span>
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="text-2xl font-black text-slate-900 font-mono">
                    {riskData.metrics.annualizedVolatilityPercent.toFixed(2)}%
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    252 Trading Days
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 leading-tight pt-1">
                  Dispersion of historical daily returns scaled annually using the standard square root of 252 rule.
                </p>
              </div>

              {/* Metric 6: Annualized Historical Return */}
              <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-2xs space-y-2 hover:border-slate-300 transition-colors">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Annualized Return
                  </span>
                  <span className="text-[10px] font-semibold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200">
                    Historical Pace
                  </span>
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="text-2xl font-black text-teal-700 font-mono">
                    {formatPercent(riskData.metrics.annualizedReturnPercent ?? 0)}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    Compound Rate
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 leading-tight pt-1">
                  Annualized compound performance pace calculated directly from historical daily portfolio returns.
                </p>
              </div>
            </div>

            {/* Stress Testing Scenarios Section */}
            <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
                  <h4 className="font-bold text-white text-base">
                    Deterministic Scenario Stress Testing
                  </h4>
                </div>
                <span className="text-xs font-semibold text-sky-300 bg-sky-500/20 px-3 py-1 rounded-full border border-sky-400/30 w-fit">
                  Historical & Scenario Analysis
                </span>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">
                Deterministic scenario models evaluate portfolio resilience based on each asset&apos;s historical covariance
                and beta sensitivity to macroeconomic shifts in the NIFTY 50 index.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs pt-1">
                {riskData.stressTests.map((scenario) => {
                  const isPositive = scenario.portfolioImpactPercent > 0;
                  return (
                    <div
                      key={scenario.name}
                      className="p-4 rounded-xl bg-slate-800/90 border border-slate-700 space-y-2.5 flex flex-col justify-between"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <span
                            className={`font-bold text-sm ${
                              isPositive ? 'text-emerald-300' : 'text-amber-300'
                            }`}
                          >
                            {scenario.name}
                          </span>
                          <span className="text-[11px] font-mono text-slate-400">
                            Index: {formatPercent(scenario.marketShockPercent)}
                          </span>
                        </div>
                        <p className="text-slate-400 text-[11px] leading-tight">
                          {scenario.explanation}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-slate-700/60 flex items-baseline justify-between">
                        <span className="text-slate-400 text-[11px]">Estimated Impact:</span>
                        <div className="text-right">
                          <span
                            className={`font-mono font-bold text-sm block ${
                              isPositive ? 'text-emerald-400' : 'text-rose-400'
                            }`}
                          >
                            {formatPercent(scenario.portfolioImpactPercent)}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono block">
                            {formatCurrency(scenario.portfolioImpactAmount)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Analyzed Holdings Sensitivity Table */}
            {riskData.analyzedHoldings && riskData.analyzedHoldings.length > 0 && (
              <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Individual Asset Sensitivity & Volatility Breakdown
                  </h4>
                  <span className="text-xs text-slate-400 font-mono">
                    {riskData.analyzedHoldings.length} Assets Analyzed
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-600">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-semibold">
                        <th className="py-2.5 px-3">Symbol</th>
                        <th className="py-2.5 px-3 text-right">Optimized Weight</th>
                        <th className="py-2.5 px-3 text-right">Rupee Allocation</th>
                        <th className="py-2.5 px-3 text-right">Beta (vs NIFTY 50)</th>
                        <th className="py-2.5 px-3 text-right">Annualized Volatility</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-mono">
                      {riskData.analyzedHoldings.map((h) => (
                        <tr key={h.symbol} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-2.5 px-3 font-bold text-slate-900 font-sans">{h.symbol}</td>
                          <td className="py-2.5 px-3 text-right text-slate-700 font-semibold">
                            {(h.weight * 100).toFixed(2)}%
                          </td>
                          <td className="py-2.5 px-3 text-right text-slate-700">
                            {formatCurrency(h.allocationAmount)}
                          </td>
                          <td className="py-2.5 px-3 text-right text-slate-800">
                            {h.assetBeta !== null && h.assetBeta !== undefined ? h.assetBeta.toFixed(2) : '—'}
                          </td>
                          <td className="py-2.5 px-3 text-right text-slate-800">
                            {h.annualizedVolatilityPercent !== null && h.annualizedVolatilityPercent !== undefined
                              ? `${h.annualizedVolatilityPercent.toFixed(2)}%`
                              : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Composite Risk Score & Action Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-slate-100 rounded-xl border border-slate-200">
              <div className="flex items-center gap-3 text-xs text-slate-700 font-medium">
                <ShieldCheck className="w-6 h-6 text-emerald-600 shrink-0" />
                <div>
                  <span>
                    Overall Risk Level:{' '}
                    <strong className="text-slate-900 font-bold">
                      {riskData.riskAssessment.riskLevel} (Composite Score {riskData.riskAssessment.riskScore}/100)
                    </strong>
                  </span>
                  <p className="text-[11px] text-slate-500 font-normal">
                    Model-based composite score combining volatility, historical maximum drawdown, 1-day 95% VaR, and beta.
                  </p>
                </div>
              </div>
              <Button
                variant="primary"
                size="sm"
                onClick={() => onNavigate('portfolio')}
                className="whitespace-nowrap"
              >
                Adjust Portfolio Weights
              </Button>
            </div>
          </div>
        )}
      </PlaceholderCard>
    </AppLayout>
  );
};

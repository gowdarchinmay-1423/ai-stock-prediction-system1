/**
 * @file components/dashboard/AiRecommendationPlaceholder.tsx
 * Real Quantitative Stock Signals powered by LSTM Neural Network predictions for Indian NSE stocks
 * (INFY, RELIANCE, TCS, HDFCBANK).
 */

import React, { useState, useEffect } from 'react';
import { PageRoute, RealPredictionResponse } from '../../types';
import predictionService from '../../services/predictionService';
import { Cpu, ArrowUpRight, ArrowDownRight, Loader2, BrainCircuit, ExternalLink } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { formatCurrency } from '../../utils/formatters';

const SUPPORTED_NSE_STOCKS = ['INFY', 'RELIANCE', 'TCS', 'HDFCBANK'];

const STOCK_NAMES: Record<string, string> = {
  INFY: 'Infosys Limited',
  RELIANCE: 'Reliance Industries Ltd',
  TCS: 'Tata Consultancy Services',
  HDFCBANK: 'HDFC Bank Limited',
};

interface Props {
  onNavigate?: (route: PageRoute) => void;
}

export const AiRecommendationPlaceholder: React.FC<Props> = ({ onNavigate }) => {
  const [predictions, setPredictions] = useState<Record<string, RealPredictionResponse | null>>({});
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    const fetchPredictions = async () => {
      setIsLoading(true);

      for (const sym of SUPPORTED_NSE_STOCKS) {
        if (!isMounted) break;
        try {
          const pred = await predictionService.getPrediction(sym, 30);
          if (isMounted) {
            setPredictions((prev) => ({ ...prev, [sym]: pred }));
          }
        } catch (err) {
          console.error(`[AiRecommendationPlaceholder] Error loading ${sym}:`, err);
        }
      }

      if (isMounted) {
        setIsLoading(false);
      }
    };

    fetchPredictions();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleStockClick = (symbol: string) => {
    if (onNavigate) {
      sessionStorage.setItem('selected_prediction_symbol', symbol);
      onNavigate('prediction');
    }
  };

  return (
    <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950 text-white rounded-2xl p-5 shadow-lg border border-slate-800">
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-blue-600 text-white">
            <Cpu className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="font-bold text-white text-base">Quantitative Stock Signals</h3>
            <p className="text-xs text-sky-300">LSTM Neural Network 30-Day Multi-Step Forecasts (NSE)</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isLoading && (
            <span className="text-[10px] font-mono text-sky-300 flex items-center gap-1">
              <Loader2 className="w-3 h-3 animate-spin" /> Evaluating models...
            </span>
          )}
          <span className="text-[10px] font-mono uppercase bg-blue-500/20 text-blue-300 border border-blue-400/30 px-2.5 py-1 rounded-full">
            Real LSTM Pipeline
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {SUPPORTED_NSE_STOCKS.map((sym) => {
          const pred = predictions[sym];
          const hasPrediction = pred && pred.status === 'SUCCESS' && pred.signal;
          const returnPct = pred?.predictedReturnPercent;
          const isPositive = returnPct !== undefined && returnPct >= 0;
          const formattedReturn =
            returnPct !== undefined ? `${isPositive ? '+' : ''}${returnPct.toFixed(2)}%` : null;

          return (
            <div
              key={sym}
              className="p-4 rounded-xl bg-slate-800/80 border border-slate-700/80 hover:border-sky-400/50 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <span className="font-extrabold text-white text-sm">{sym}</span>
                    <span className="text-[10px] text-slate-400 block">{STOCK_NAMES[sym] || 'NSE Stock'}</span>
                  </div>

                  {hasPrediction ? (
                    <Badge
                      variant={
                        pred.signal === 'BUY'
                          ? 'buy'
                          : pred.signal === 'SELL'
                          ? 'sell'
                          : 'hold'
                      }
                      size="sm"
                    >
                      {pred.signal}
                    </Badge>
                  ) : (
                    <span className="text-[10px] font-semibold text-slate-400 bg-slate-700/60 px-2 py-0.5 rounded">
                      Model Ready
                    </span>
                  )}
                </div>

                {hasPrediction ? (
                  <div className="mt-3 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between text-slate-300">
                      <span className="text-[11px] text-slate-400">Current:</span>
                      <span className="font-semibold text-white">
                        {pred.currentPrice ? formatCurrency(pred.currentPrice) : '—'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-slate-300">
                      <span className="text-[11px] text-slate-400">30D Forecast:</span>
                      <span className="font-extrabold text-sky-300">
                        {pred.finalPredictedPrice ? formatCurrency(pred.finalPredictedPrice) : '—'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-1 border-t border-slate-700/60">
                      <span className="text-[11px] text-slate-400">Expected Change:</span>
                      <span
                        className={`font-bold flex items-center gap-0.5 ${
                          isPositive ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {isPositive ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                        {formattedReturn}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="mt-3 p-2.5 rounded-lg bg-slate-900/60 border border-slate-700/50 text-center">
                    <p className="text-[11px] text-slate-400">
                      {isLoading ? 'Checking model...' : 'Prediction unavailable'}
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-700/60 flex items-center justify-between">
                <button
                  onClick={() => handleStockClick(sym)}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-xs font-semibold bg-blue-600/80 hover:bg-blue-600 text-white transition-colors cursor-pointer"
                >
                  <BrainCircuit className="w-3.5 h-3.5" />
                  <span>{hasPrediction ? 'View Forecast' : 'Analyze'}</span>
                  <ExternalLink className="w-3 h-3 opacity-70" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

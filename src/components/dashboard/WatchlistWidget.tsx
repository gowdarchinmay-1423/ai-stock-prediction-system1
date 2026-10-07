/**
 * @file components/dashboard/WatchlistWidget.tsx
 * Real Watchlist widget populated from Supabase user watchlist and hydrated with live LSTM predictions.
 */

import React, { useState, useEffect } from 'react';
import { StockItem, PageRoute, RealPredictionResponse } from '../../types';
import { Badge } from '../ui/Badge';
import { ArrowUpRight, ArrowDownRight, ChevronRight, Eye, BrainCircuit, Loader2, Plus } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';
import { useAuth } from '../../contexts/AuthContext';
import watchlistRepository from '../../services/db/watchlistRepository';
import predictionService from '../../services/predictionService';

interface Props {
  watchlist?: StockItem[];
  onNavigate: (route: PageRoute) => void;
}

export const WatchlistWidget: React.FC<Props> = ({ watchlist: propWatchlist, onNavigate }) => {
  const { user } = useAuth();
  const [watchlist, setWatchlist] = useState<StockItem[]>(propWatchlist || []);
  const [predictions, setPredictions] = useState<Record<string, RealPredictionResponse | null>>({});
  const [isLoading, setIsLoading] = useState<boolean>(!propWatchlist);

  useEffect(() => {
    let isMounted = true;

    const loadWatchlistAndPredictions = async () => {
      if (propWatchlist && propWatchlist.length > 0) {
        setWatchlist(propWatchlist);
        setIsLoading(false);
        return;
      }

      if (!user?.id) {
        setWatchlist([]);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      try {
        const items = await watchlistRepository.getWatchlist(user.id);
        if (!isMounted) return;
        setWatchlist(items);

        if (items.length > 0) {
          const results = await Promise.allSettled(
            items.map(async (item) => {
              const cleanSym = item.symbol.toUpperCase().replace(/\.(NS|BO)$/, '');
              try {
                const pred = await predictionService.getPrediction(cleanSym, 30);
                return { symbol: cleanSym, pred };
              } catch {
                return { symbol: cleanSym, pred: null };
              }
            })
          );

          if (!isMounted) return;
          const map: Record<string, RealPredictionResponse | null> = {};
          results.forEach((r) => {
            if (r.status === 'fulfilled' && r.value) {
              map[r.value.symbol] = r.value.pred;
            }
          });
          setPredictions(map);
        }
      } catch (err) {
        console.error('[WatchlistWidget] Error fetching watchlist:', err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadWatchlistAndPredictions();

    return () => {
      isMounted = false;
    };
  }, [user?.id, propWatchlist]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col h-full">
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
        <div>
          <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
            <Eye className="w-4 h-4 text-blue-600" /> Watchlist Overview
          </h3>
          <p className="text-xs text-slate-500">Tracked stocks & LSTM derived signals</p>
        </div>
        <button
          onClick={() => onNavigate('watchlist')}
          className="text-xs font-semibold text-[#2563EB] hover:text-blue-700 flex items-center gap-0.5 cursor-pointer"
        >
          <span>View All</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {isLoading ? (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-slate-400">
          <Loader2 className="w-6 h-6 animate-spin text-blue-600 mb-2" />
          <p className="text-xs">Loading watchlist...</p>
        </div>
      ) : watchlist.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-2">
            <Eye className="w-5 h-5" />
          </div>
          <p className="text-xs font-semibold text-slate-700">No stocks in watchlist yet</p>
          <p className="text-[11px] text-slate-400 mt-1 max-w-[200px]">
            Add stocks to track real-time quotes and AI price forecasts.
          </p>
          <button
            onClick={() => onNavigate('watchlist')}
            className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 text-xs font-bold transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Stocks
          </button>
        </div>
      ) : (
        <div className="divide-y divide-slate-100 overflow-y-auto max-h-[380px] flex-1">
          {watchlist.map((stock) => {
            const cleanSym = stock.symbol.toUpperCase().replace(/\.(NS|BO)$/, '');
            const pred = predictions[cleanSym];
            const isPositive = stock.change >= 0;

            const hasSignal = pred && pred.status === 'SUCCESS' && pred.signal;
            const returnPct = pred?.predictedReturnPercent;
            const sign = returnPct !== undefined && returnPct >= 0 ? '+' : '';
            const formattedReturn = returnPct !== undefined ? `${sign}${returnPct.toFixed(2)}%` : '';

            return (
              <div
                key={stock.symbol}
                className="py-3 flex items-center justify-between hover:bg-slate-50 p-2 rounded-xl transition-colors cursor-pointer group"
                onClick={() => {
                  sessionStorage.setItem('selected_prediction_symbol', cleanSym);
                  onNavigate('stock-details');
                }}
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-slate-900 text-white font-bold text-xs flex items-center justify-center shrink-0 group-hover:bg-blue-600 transition-colors">
                    {cleanSym.slice(0, 3)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-xs">{cleanSym}</span>
                      {hasSignal ? (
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
                          {pred.signal} {formattedReturn ? `(${formattedReturn})` : ''}
                        </Badge>
                      ) : (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            sessionStorage.setItem('selected_prediction_symbol', cleanSym);
                            onNavigate('prediction');
                          }}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600 hover:bg-blue-50 hover:text-blue-700 transition-colors"
                        >
                          <BrainCircuit className="w-3 h-3 text-slate-400" />
                          Analyze
                        </button>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 truncate max-w-[130px]">{stock.name}</p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="font-extrabold text-slate-900 text-xs">
                    {formatCurrency(stock.price, stock.currency || 'INR')}
                  </p>
                  <div
                    className={`text-[11px] font-semibold flex items-center justify-end gap-0.5 ${
                      isPositive ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {isPositive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                    <span>{isPositive ? '+' : ''}{stock.changePercent}%</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

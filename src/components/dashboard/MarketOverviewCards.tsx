/**
 * @file components/dashboard/MarketOverviewCards.tsx
 * Real Market Overview cards displaying Indian benchmark indices (NIFTY 50, SENSEX, NIFTY BANK, NIFTY IT)
 * connected to FastAPI stock service.
 */

import React, { useState, useEffect } from 'react';
import { MarketIndex } from '../../types';
import stockService from '../../services/stockService';
import { TrendingUp, TrendingDown, Loader2, AlertCircle, RefreshCw } from 'lucide-react';

interface Props {
  indices?: MarketIndex[];
}

export const MarketOverviewCards: React.FC<Props> = ({ indices: propIndices }) => {
  const [indices, setIndices] = useState<MarketIndex[]>(propIndices || []);
  const [isLoading, setIsLoading] = useState<boolean>(!propIndices || propIndices.length === 0);
  const [error, setError] = useState<string | null>(null);

  const fetchIndices = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await stockService.getMarketIndices();
      if (Array.isArray(data) && data.length > 0) {
        setIndices(data);
      } else if (!indices || indices.length === 0) {
        setIndices([]);
      }
    } catch (err: any) {
      console.error('[MarketOverviewCards] Failed to load market indices:', err);
      setError(err?.message || 'Unable to connect to live market indices feed.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (propIndices && propIndices.length > 0) {
      setIndices(propIndices);
      setIsLoading(false);
    } else {
      fetchIndices();
    }
  }, [propIndices]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-bold text-slate-900 text-base">Indian Market Indices</h3>
          <p className="text-xs text-slate-500">Real-time benchmark index movements (NSE & BSE)</p>
        </div>
        <div className="flex items-center gap-2">
          {isLoading ? (
            <span className="text-[11px] font-semibold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md flex items-center gap-1">
              <Loader2 className="w-3 h-3 animate-spin" /> Updating...
            </span>
          ) : (
            <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-2.5 py-1 rounded-md">
              Live Feed
            </span>
          )}
        </div>
      </div>

      {isLoading && indices.length === 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/50 animate-pulse h-20">
              <div className="h-3 bg-slate-200 rounded w-1/2 mb-3" />
              <div className="h-5 bg-slate-200 rounded w-3/4" />
            </div>
          ))}
        </div>
      ) : error && indices.length === 0 ? (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-rose-800">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={fetchIndices}
            className="text-xs text-rose-700 hover:text-rose-900 font-semibold flex items-center gap-1 cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" /> Retry
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {indices.map((idx) => {
            const isPositive = (idx.change ?? 0) >= 0;
            const priceVal = idx.price ?? idx.value ?? 0;
            return (
              <div
                key={idx.name || idx.symbol}
                className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/60 hover:bg-white hover:border-slate-300 transition-all"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-slate-800 text-xs">{idx.name}</span>
                  <span
                    className={`text-[11px] font-bold flex items-center gap-0.5 ${
                      isPositive ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                    {isPositive ? '+' : ''}{idx.changePercent}%
                  </span>
                </div>
                <div className="flex items-baseline justify-between mt-2">
                  <span className="text-base font-extrabold text-slate-900">
                    {priceVal.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {isPositive ? '+' : ''}{Number(idx.change).toFixed(2)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

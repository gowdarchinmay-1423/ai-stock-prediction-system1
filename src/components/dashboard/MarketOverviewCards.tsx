/**
 * @file components/dashboard/MarketOverviewCards.tsx
 * Market Overview cards displaying S&P 500, NASDAQ, NIFTY 50, and AI Tech Index with mini sparklines.
 */

import React from 'react';
import { MarketIndex } from '../../types';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface Props {
  indices: MarketIndex[];
}

export const MarketOverviewCards: React.FC<Props> = ({ indices }) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-bold text-slate-900 text-base">Global Market Overview</h3>
          <p className="text-xs text-slate-500">Real-time benchmark index movements</p>
        </div>
        <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md">
          Live Feed
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {indices.map((idx) => {
          const isPositive = idx.change >= 0;
          return (
            <div
              key={idx.name}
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
                  {idx.value.toLocaleString()}
                </span>
                <span className="text-[10px] text-slate-400 font-mono">
                  {isPositive ? '+' : ''}{idx.change}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

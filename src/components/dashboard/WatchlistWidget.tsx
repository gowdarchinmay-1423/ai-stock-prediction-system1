/**
 * @file components/dashboard/WatchlistWidget.tsx
 * Watchlist widget with live stock badges, volume, AI signals, and prices.
 */

import React from 'react';
import { StockItem, PageRoute } from '../../types';
import { Badge } from '../ui/Badge';
import { ArrowUpRight, ArrowDownRight, ChevronRight, Eye } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

interface Props {
  watchlist: StockItem[];
  onNavigate: (route: PageRoute) => void;
}

export const WatchlistWidget: React.FC<Props> = ({ watchlist, onNavigate }) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col h-full">
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
        <div>
          <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
            <Eye className="w-4 h-4 text-blue-600" /> Watchlist Overview
          </h3>
          <p className="text-xs text-slate-500">Tracked stocks & AI sentiment signals</p>
        </div>
        <button
          onClick={() => onNavigate('watchlist')}
          className="text-xs font-semibold text-[#2563EB] hover:text-blue-700 flex items-center gap-0.5"
        >
          <span>View All</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="divide-y divide-slate-100 overflow-y-auto max-h-[380px]">
        {watchlist.map((stock) => {
          const isPositive = stock.change >= 0;
          return (
            <div
              key={stock.symbol}
              onClick={() => onNavigate('stock-details')}
              className="py-3 flex items-center justify-between hover:bg-slate-50 p-2 rounded-xl transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-slate-900 text-white font-bold text-xs flex items-center justify-center shrink-0 group-hover:bg-blue-600 transition-colors">
                  {stock.symbol.slice(0, 3)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 text-xs">{stock.symbol}</span>
                    {stock.aiSignal && (
                      <Badge
                        variant={
                          stock.aiSignal === 'BUY'
                            ? 'buy'
                            : stock.aiSignal === 'SELL'
                            ? 'sell'
                            : 'hold'
                        }
                        size="sm"
                      >
                        {stock.aiSignal} ({stock.aiConfidence}%)
                      </Badge>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 truncate max-w-[130px]">{stock.name}</p>
                </div>
              </div>

              <div className="text-right">
                <p className="font-extrabold text-slate-900 text-xs">{formatCurrency(stock.price, stock.currency || 'INR')}</p>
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
    </div>
  );
};

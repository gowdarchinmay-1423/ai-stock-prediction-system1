/**
 * @file pages/StockDetailsPage.tsx
 * Stock Details Page UI Placeholder with market depth, price metrics, order panel layout, and technical signals.
 */

import React, { useState } from 'react';
import { AppLayout } from '../components/layout/AppLayout';
import { PlaceholderCard } from '../components/ui/PlaceholderCard';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { PageRoute } from '../types';
import { MOCK_WATCHLIST } from '../constants/mockData';
import { LineChart, TrendingUp, DollarSign, Layers, Activity, Volume2, Shield, ArrowUpRight, ArrowDownRight, Search } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

interface Props {
  onNavigate: (route: PageRoute) => void;
}

export const StockDetailsPage: React.FC<Props> = ({ onNavigate }) => {
  const [selectedSymbol, setSelectedSymbol] = useState('NVDA');
  const activeStock = MOCK_WATCHLIST.find((s) => s.symbol === selectedSymbol) || MOCK_WATCHLIST[0];

  return (
    <AppLayout currentRoute="stock-details" onNavigate={onNavigate}>
      <PlaceholderCard
        title="Stock Analysis & Market Depth"
        category="Stock Details Module"
        description="Comprehensive individual stock analysis interface featuring real-time price quotes, technical indicator gauges, order entry panel, and LSTM AI confidence scores."
        icon={<LineChart className="w-6 h-6" />}
      >
        {/* Symbol Selector Toolbar */}
        <div className="flex flex-wrap items-center gap-2 mb-6 pb-4 border-b border-slate-100">
          <span className="text-xs font-bold text-slate-500 uppercase mr-2">Select Stock:</span>
          {MOCK_WATCHLIST.map((stk) => (
            <button
              key={stk.symbol}
              onClick={() => setSelectedSymbol(stk.symbol)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                selectedSymbol === stk.symbol
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {stk.symbol}
            </button>
          ))}
        </div>

        {/* Selected Stock Header Banner */}
        <div className="bg-slate-900 text-white p-6 rounded-2xl mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border border-slate-800">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h3 className="text-2xl font-extrabold tracking-tight">{activeStock.name} ({activeStock.symbol})</h3>
              <Badge variant={activeStock.aiSignal === 'BUY' ? 'buy' : 'sell'}>
                AI Signal: {activeStock.aiSignal} ({activeStock.aiConfidence}%)
              </Badge>
            </div>
            <p className="text-xs text-slate-400">Sector: {activeStock.sector} • Market Cap: {activeStock.marketCap} • Volume: {activeStock.volume}</p>
          </div>

          <div className="text-left md:text-right">
            <span className="text-3xl font-extrabold text-white">{formatCurrency(activeStock.price, (activeStock as any).currency || 'INR')}</span>
            <div className="flex items-center md:justify-end gap-1 text-xs font-bold text-emerald-400 mt-1">
              <ArrowUpRight className="w-4 h-4" />
              <span>+{formatCurrency(activeStock.change, (activeStock as any).currency || 'INR')} (+{activeStock.changePercent}%) Today</span>
            </div>
          </div>
        </div>

        {/* Technical Analysis Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Key Fundamentals Card */}
          <div className="bg-slate-50 p-5 rounded-xl border border-slate-200/80 space-y-3">
            <h4 className="font-bold text-slate-900 text-sm pb-2 border-b border-slate-200">Financial Metrics</h4>
            <div className="flex justify-between text-xs"><span className="text-slate-500">52-Week Range</span><span className="font-bold text-slate-800">₹75.20 - ₹140.76</span></div>
            <div className="flex justify-between text-xs"><span className="text-slate-500">P/E Ratio</span><span className="font-bold text-slate-800">42.8x</span></div>
            <div className="flex justify-between text-xs"><span className="text-slate-500">Beta (Volatility)</span><span className="font-bold text-slate-800">1.45</span></div>
            <div className="flex justify-between text-xs"><span className="text-slate-500">EPS (TTM)</span><span className="font-bold text-slate-800">₹3.02</span></div>
          </div>

          {/* AI Neural Net Analysis Card */}
          <div className="bg-blue-50/80 p-5 rounded-xl border border-blue-200 space-y-3">
            <h4 className="font-bold text-blue-900 text-sm pb-2 border-b border-blue-200/80 flex items-center justify-between">
              <span>AI Neural Forecast</span>
              <span className="text-[10px] bg-blue-600 text-white px-2 py-0.5 rounded font-mono">30-DAY</span>
            </h4>
            <div className="flex justify-between text-xs"><span className="text-slate-600">Predicted Target</span><span className="font-bold text-blue-700">{formatCurrency(activeStock.price * 1.12, (activeStock as any).currency || 'INR')}</span></div>
            <div className="flex justify-between text-xs"><span className="text-slate-600">Model Confidence</span><span className="font-bold text-emerald-700">{activeStock.aiConfidence}% Confidence</span></div>
            <div className="flex justify-between text-xs"><span className="text-slate-600">RSI Signal</span><span className="font-bold text-slate-800">62.4 (Neutral-Bullish)</span></div>
            <div className="flex justify-between text-xs"><span className="text-slate-600">MACD Crossover</span><span className="font-bold text-emerald-600">Positive Crossover</span></div>
          </div>

          {/* Simulated Order Entry Panel Layout */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-3 shadow-2xs">
            <h4 className="font-bold text-slate-900 text-sm pb-2 border-b border-slate-200">Order Execution Panel</h4>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="primary" size="sm" className="w-full">Buy Shares</Button>
              <Button variant="outline" size="sm" className="w-full text-rose-600 border-rose-200 hover:bg-rose-50">Sell Shares</Button>
            </div>
            <p className="text-[11px] text-slate-500 text-center pt-2">
              Order execution sandbox mode.
            </p>
          </div>
        </div>
      </PlaceholderCard>
    </AppLayout>
  );
};

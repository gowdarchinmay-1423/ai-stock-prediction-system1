/**
 * @file components/dashboard/AiRecommendationPlaceholder.tsx
 * AI Recommendation callout cards showing action signals, confidence scores, and neural rationale.
 */

import React from 'react';
import { AiRecommendation } from '../../types';
import { Sparkles, ArrowUpRight, ShieldAlert, Cpu } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { formatCurrency } from '../../utils/formatters';

interface Props {
  recommendations: AiRecommendation[];
}

export const AiRecommendationPlaceholder: React.FC<Props> = ({ recommendations }) => {
  return (
    <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950 text-white rounded-2xl p-5 shadow-lg border border-slate-800">
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-blue-600 text-white">
            <Cpu className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="font-bold text-white text-base">Quantitative Stock Signals</h3>
            <p className="text-xs text-sky-300">LSTM Neural Network & Volatility Analysis</p>
          </div>
        </div>
        <span className="text-[10px] font-mono uppercase bg-amber-500/20 text-amber-300 border border-amber-400/30 px-2.5 py-1 rounded-full">
          Sample Demo Signals
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {recommendations.map((rec) => (
          <div
            key={rec.id}
            className="p-4 rounded-xl bg-slate-800/80 border border-slate-700/80 hover:border-sky-400/50 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <div>
                  <span className="font-extrabold text-white text-sm">{rec.symbol}</span>
                  <span className="text-[10px] text-slate-400 block">{rec.companyName}</span>
                </div>
                <Badge
                  variant={
                    rec.action === 'Strong Buy' || rec.action === 'Accumulate'
                      ? 'buy'
                      : 'sell'
                  }
                  size="sm"
                >
                  {rec.action}
                </Badge>
              </div>

              <p className="text-xs text-slate-300 mt-2 leading-snug">{rec.rationale}</p>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-700/60 flex items-center justify-between text-xs">
              <div>
                <span className="text-[10px] text-slate-400 block">Target Price</span>
                <span className="font-extrabold text-sky-300">{formatCurrency(rec.targetPrice)}</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 block">Signal Score</span>
                <span className="font-extrabold text-emerald-400">{rec.confidence}%</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

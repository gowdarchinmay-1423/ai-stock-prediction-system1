/**
 * @file components/illustrations/AiPredictionIllustration.tsx
 * Custom vector & Framer Motion SVG illustration placeholder for AI Neural Net Stock Prediction.
 */

import React from 'react';
import { motion } from 'motion/react';
import { BrainCircuit, Sparkles, TrendingUp, Cpu } from 'lucide-react';

export const AiPredictionIllustration: React.FC = () => {
  return (
    <div className="relative w-full h-72 md:h-80 bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950 rounded-2xl p-6 overflow-hidden flex flex-col justify-between border border-slate-700/80 shadow-xl">
      {/* Background Neural Grid Graphic */}
      <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#38BDF8_1px,transparent_1px)] [background-size:16px_16px]" />

      {/* Top Bar */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-2 px-3 py-1 bg-blue-500/20 rounded-full border border-blue-400/30 text-sky-300 text-xs font-mono">
          <BrainCircuit className="w-4 h-4 text-sky-400 animate-pulse" />
          <span>LSTM Neural Predictor v1.0</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-300 font-medium">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Sequence Neural Net</span>
        </div>
      </div>

      {/* Center Interactive Stock Curve Graphic */}
      <div className="relative z-10 my-auto py-2">
        <svg className="w-full h-32 overflow-visible" viewBox="0 0 400 100">
          <defs>
            <linearGradient id="aiGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#2563EB" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Forecast Confidence Area */}
          <path
            d="M 10 70 Q 100 60, 200 40 T 390 10 L 390 90 L 200 90 Q 100 90, 10 90 Z"
            fill="url(#aiGradient)"
          />

          {/* Historical Price Trend */}
          <path
            d="M 10 75 Q 60 80, 110 65 T 200 40"
            fill="none"
            stroke="#94A3B8"
            strokeWidth="3"
            strokeDasharray="4 4"
          />

          {/* AI Projected Curve */}
          <motion.path
            d="M 200 40 Q 280 25, 390 10"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="4"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 2, repeat: Infinity, repeatType: 'reverse' }}
          />

          {/* Neural Nodes */}
          <circle cx="200" cy="40" r="6" fill="#38BDF8" className="animate-ping" />
          <circle cx="200" cy="40" r="6" fill="#2563EB" />
          <circle cx="390" cy="10" r="5" fill="#38BDF8" />
        </svg>
      </div>

      {/* Bottom Info Bar */}
      <div className="relative z-10 grid grid-cols-3 gap-2 bg-slate-800/80 backdrop-blur-md rounded-xl p-3 border border-slate-700/60 text-center">
        <div>
          <p className="text-[10px] text-slate-400 uppercase font-semibold">Model</p>
          <p className="text-xs font-bold text-white flex items-center justify-center gap-1">
            <Cpu className="w-3 h-3 text-sky-400" /> Deep LSTM
          </p>
        </div>
        <div>
          <p className="text-[10px] text-slate-400 uppercase font-semibold">Horizon</p>
          <p className="text-xs font-bold text-sky-300">30-Day Forecast</p>
        </div>
        <div>
          <p className="text-[10px] text-slate-400 uppercase font-semibold">Signal</p>
          <p className="text-xs font-bold text-emerald-400 flex items-center justify-center gap-0.5">
            <TrendingUp className="w-3 h-3" /> Bullish +14.2%
          </p>
        </div>
      </div>
    </div>
  );
};

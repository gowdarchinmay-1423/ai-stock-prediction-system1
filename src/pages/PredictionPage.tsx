/**
 * @file pages/PredictionPage.tsx
 * AI Stock Price Prediction Page UI Placeholder featuring LSTM model parameters, feature importance, and horizon controls.
 */

import React, { useState } from 'react';
import { AppLayout } from '../components/layout/AppLayout';
import { PlaceholderCard } from '../components/ui/PlaceholderCard';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { PageRoute } from '../types';
import { BrainCircuit, Sparkles, Cpu, Sliders, BarChart2, CheckCircle2, RefreshCw } from 'lucide-react';

interface Props {
  onNavigate: (route: PageRoute) => void;
}

export const PredictionPage: React.FC<Props> = ({ onNavigate }) => {
  const [horizon, setHorizon] = useState<'7D' | '30D' | '90D'>('30D');

  return (
    <AppLayout currentRoute="prediction" onNavigate={onNavigate}>
      <PlaceholderCard
        title="AI Neural Price Prediction Model Engine"
        category="Deep Learning Module"
        description="Long Short-Term Memory (LSTM) sequence prediction engine. Analyzes historical stock prices, moving averages, trading volumes, and sentiment vectors to project multi-horizon price targets."
        icon={<BrainCircuit className="w-6 h-6" />}
      >
        {/* Forecast Horizon Selector */}
        <div className="flex items-center justify-between bg-slate-900 text-white p-5 rounded-2xl mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Sparkles className="w-4 h-4 text-sky-400" />
              <h3 className="font-extrabold text-base">Select Prediction Time Horizon</h3>
            </div>
            <p className="text-xs text-slate-400">Target confidence dynamically adjusts based on sequence length</p>
          </div>

          <div className="flex items-center gap-2 bg-slate-800 p-1.5 rounded-xl border border-slate-700">
            {(['7D', '30D', '90D'] as const).map((h) => (
              <button
                key={h}
                onClick={() => setHorizon(h)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  horizon === h ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
                }`}
              >
                {h} Forecast
              </button>
            ))}
          </div>
        </div>

        {/* Neural Network Hyperparameters & Feature Importance */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Model Metrics */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
            <h4 className="font-bold text-slate-900 text-sm pb-2 border-b border-slate-100 flex items-center justify-between">
              <span>Model Architecture Specifications</span>
              <Badge variant="primary">LSTM + Transformer</Badge>
            </h4>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between"><span className="text-slate-500">Model Type</span><span className="font-bold text-slate-800">Bi-directional LSTM</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Training Epochs</span><span className="font-bold text-slate-800">250 Iterations</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Validation Accuracy (R²)</span><span className="font-bold text-emerald-600">0.914</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Mean Absolute Error (MAE)</span><span className="font-bold text-slate-800">1.24%</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Training Window</span><span className="font-bold text-slate-800">5 Years Daily OHLCV</span></div>
            </div>
          </div>

          {/* Feature Importance Weights */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
            <h4 className="font-bold text-slate-900 text-sm pb-2 border-b border-slate-100">
              Feature Vector Weights
            </h4>
            <div className="space-y-3 text-xs">
              <div>
                <div className="flex justify-between font-bold mb-1"><span className="text-slate-700">Historical Price Momentum</span><span>38%</span></div>
                <div className="w-full bg-slate-100 rounded-full h-1.5"><div className="bg-blue-600 h-1.5 rounded-full w-[38%]" /></div>
              </div>
              <div>
                <div className="flex justify-between font-bold mb-1"><span className="text-slate-700">Volume Dynamics & Liquidity</span><span>28%</span></div>
                <div className="w-full bg-slate-100 rounded-full h-1.5"><div className="bg-sky-400 h-1.5 rounded-full w-[28%]" /></div>
              </div>
              <div>
                <div className="flex justify-between font-bold mb-1"><span className="text-slate-700">Market Sentiment Analysis</span><span>20%</span></div>
                <div className="w-full bg-slate-100 rounded-full h-1.5"><div className="bg-emerald-500 h-1.5 rounded-full w-[20%]" /></div>
              </div>
              <div>
                <div className="flex justify-between font-bold mb-1"><span className="text-slate-700">Sector Correlation Index</span><span>14%</span></div>
                <div className="w-full bg-slate-100 rounded-full h-1.5"><div className="bg-slate-700 h-1.5 rounded-full w-[14%]" /></div>
              </div>
            </div>
          </div>
        </div>

        {/* Phase 1 Execution Info */}
        <div className="p-4 bg-blue-50/80 rounded-xl border border-blue-200 text-xs text-slate-700 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-blue-600 shrink-0" />
            <span>Phase 1 Frontend AI Prediction Panel complete. Ready for PyTorch / TensorFlow backend model endpoint integration.</span>
          </div>
          <Button variant="primary" size="sm" onClick={() => onNavigate('dashboard')}>
            Return to Dashboard
          </Button>
        </div>
      </PlaceholderCard>
    </AppLayout>
  );
};

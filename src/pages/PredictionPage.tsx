/**
 * @file pages/PredictionPage.tsx
 * Real Stock Price Prediction Page powered by FastAPI LSTM Neural Network Models.
 */

import React, { useState, useEffect } from 'react';
import { AppLayout } from '../components/layout/AppLayout';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { PageRoute, RealPredictionResponse } from '../types';
import predictionService from '../services/predictionService';
import {
  BrainCircuit,
  Sparkles,
  Cpu,
  RefreshCw,
  Search,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  BarChart2,
  Calendar,
  Layers,
  CheckCircle2
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area
} from 'recharts';

interface Props {
  onNavigate: (route: PageRoute) => void;
}

const POPULAR_STOCKS = ['INFY', 'RELIANCE', 'TCS', 'HDFCBANK', 'SBIN', 'ITC', 'ADANIENT', 'ANGELONE'];

export const PredictionPage: React.FC<Props> = ({ onNavigate }) => {
  const initialSymbol = sessionStorage.getItem('selected_prediction_symbol') || 'INFY';
  const [selectedSymbol, setSelectedSymbol] = useState<string>(initialSymbol);
  const [searchInput, setSearchInput] = useState<string>(initialSymbol);
  const [horizon, setHorizon] = useState<7 | 30 | 90>(30);

  const [prediction, setPrediction] = useState<RealPredictionResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isTraining, setIsTraining] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const loadPrediction = async (sym: string, h: number) => {
    sessionStorage.setItem('selected_prediction_symbol', sym);
    setIsLoading(true);
    setError(null);
    try {
      const res = await predictionService.getPrediction(sym, h);
      setPrediction(res);
    } catch (err: any) {
      console.error('Failed to load prediction:', err);
      const msg = err?.response?.data?.detail || err?.message || 'Failed to connect to ML prediction endpoint.';
      setError(msg);
      setPrediction(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPrediction(selectedSymbol, horizon);
  }, [selectedSymbol, horizon]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchInput.trim()) return;
    const clean = searchInput.trim().toUpperCase().replace('.NS', '').replace('.BO', '');
    setSelectedSymbol(clean);
  };

  const handleSelectPopular = (sym: string) => {
    setSearchInput(sym);
    setSelectedSymbol(sym);
  };

  const handleTrainModel = async () => {
    setIsTraining(true);
    setError(null);
    try {
      await predictionService.trainModel(selectedSymbol, 35);
      await loadPrediction(selectedSymbol, horizon);
    } catch (err: any) {
      console.error('Failed to train model:', err);
      const msg = err?.response?.data?.detail || err?.message || 'Failed to train LSTM model.';
      setError(msg);
    } finally {
      setIsTraining(false);
    }
  };

  // Prepare chart data
  const chartData = prediction?.forecast
    ? prediction.forecast.map((pt) => ({
        day: `Day ${pt.step}`,
        predictedPrice: pt.predictedPrice,
      }))
    : [];

  return (
    <AppLayout currentRoute="prediction" onNavigate={onNavigate}>
      <div className="space-y-6 max-w-7xl mx-auto pb-12">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
              <BrainCircuit className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                Real LSTM Neural Stock Predictor
                <Badge variant="primary" className="text-[10px] uppercase font-bold">
                  FastAPI Engine
                </Badge>
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Genuine sequence modeling trained on 5-year historical OHLCV data with 13 technical features.
              </p>
            </div>
          </div>

          {/* Quick Popular Ticker Buttons */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-slate-400 mr-1">Popular:</span>
            {POPULAR_STOCKS.map((sym) => (
              <button
                key={sym}
                onClick={() => handleSelectPopular(sym)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                  selectedSymbol === sym
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {sym}
              </button>
            ))}
          </div>
        </div>

        {/* Ticker Search & Forecast Horizon Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Search Box */}
          <form onSubmit={handleSearchSubmit} className="lg:col-span-2 flex items-center gap-2 bg-white p-2 rounded-2xl border border-slate-200 shadow-xs">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Enter stock symbol (e.g. RELIANCE, INFY, TCS, HDFCBANK)..."
                className="w-full pl-10 pr-4 py-2 text-xs font-semibold text-slate-900 bg-transparent rounded-xl focus:outline-hidden"
              />
            </div>
            <Button type="submit" variant="primary" size="sm" className="shrink-0">
              Analyze Stock
            </Button>
          </form>

          {/* Horizon Selector */}
          <div className="flex items-center justify-between bg-slate-900 text-white p-2 rounded-2xl border border-slate-800 shadow-xs">
            <div className="pl-3">
              <span className="text-xs font-bold text-slate-300">Horizon:</span>
            </div>
            <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-xl">
              {([7, 30, 90] as const).map((h) => (
                <button
                  key={h}
                  onClick={() => setHorizon(h)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    horizon === h ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {h}D Forecast
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main Status / Content Display */}
        {isTraining ? (
          <div className="bg-white p-12 rounded-2xl border border-slate-200 shadow-xs text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto animate-spin">
              <RefreshCw className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Training LSTM Neural Network for {selectedSymbol}</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
                Fetching 5-year OHLCV daily data, extracting 13 technical features, splitting chronologically (70/15/15), and fitting sequence model with EarlyStopping...
              </p>
            </div>
          </div>
        ) : isLoading ? (
          <div className="bg-white p-12 rounded-2xl border border-slate-200 shadow-xs text-center space-y-4">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto animate-pulse">
              <BrainCircuit className="w-6 h-6" />
            </div>
            <p className="text-xs font-semibold text-slate-600">Loading forecast from FastAPI prediction service...</p>
          </div>
        ) : error ? (
          <div className="bg-rose-50 border border-rose-200 p-6 rounded-2xl text-rose-800 flex items-start gap-4">
            <AlertCircle className="w-6 h-6 shrink-0 text-rose-600 mt-0.5" />
            <div className="space-y-2">
              <h4 className="font-bold text-sm">Prediction Service Error</h4>
              <p className="text-xs">{error}</p>
              <Button variant="secondary" size="sm" onClick={() => loadPrediction(selectedSymbol, horizon)}>
                Retry Request
              </Button>
            </div>
          </div>
        ) : prediction?.status === 'MODEL_NOT_TRAINED' ? (
          <div className="bg-amber-50 border border-amber-200 p-8 rounded-2xl text-amber-900 flex flex-col items-center text-center space-y-4">
            <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
              <Cpu className="w-6 h-6" />
            </div>
            <div className="max-w-md space-y-1">
              <h3 className="font-bold text-base text-slate-900">LSTM Model Not Trained for {selectedSymbol}</h3>
              <p className="text-xs text-slate-600">
                No saved prediction weights found for <span className="font-bold">{selectedSymbol}</span>. Click below to initiate genuine ML model training on historical NSE market data.
              </p>
            </div>
            <Button variant="primary" onClick={handleTrainModel} className="flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              Train LSTM Model for {selectedSymbol}
            </Button>
          </div>
        ) : prediction?.status === 'SUCCESS' ? (
          <div className="space-y-6">
            {/* Top Metrics Banner */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
                <span className="text-xs font-medium text-slate-500">Current Price</span>
                <div className="text-xl font-extrabold text-slate-900">
                  ₹{prediction.currentPrice?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </div>
                <span className="text-[10px] text-slate-400">NSE Live Close</span>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
                <span className="text-xs font-medium text-slate-500">{prediction.horizon}D Forecast Target</span>
                <div className="text-xl font-extrabold text-slate-900">
                  ₹{prediction.finalPredictedPrice?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </div>
                <span className="text-[10px] text-slate-400">Recursive LSTM output</span>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
                <span className="text-xs font-medium text-slate-500">Expected Change</span>
                <div
                  className={`text-xl font-extrabold flex items-center gap-1 ${
                    (prediction.predictedReturnPercent || 0) >= 0 ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {(prediction.predictedReturnPercent || 0) >= 0 ? (
                    <TrendingUp className="w-5 h-5" />
                  ) : (
                    <TrendingDown className="w-5 h-5" />
                  )}
                  {(prediction.predictedReturnPercent || 0) >= 0 ? '+' : ''}
                  {prediction.predictedReturnPercent}%
                </div>
                <span className="text-[10px] text-slate-400">Over {prediction.horizon} trading days</span>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
                <span className="text-xs font-medium text-slate-500">Derived Signal</span>
                <div className="pt-0.5">
                  <Badge
                    variant={
                      prediction.signal === 'BUY'
                        ? 'success'
                        : prediction.signal === 'SELL'
                        ? 'danger'
                        : 'warning'
                    }
                    className="text-xs px-3 py-1 font-extrabold uppercase"
                  >
                    {prediction.signal}
                  </Badge>
                </div>
                <span className="text-[10px] text-slate-400 block pt-1">
                  Threshold: &ge;+3% BUY, &le;-3% SELL
                </span>
              </div>
            </div>

            {/* Forecast Chart */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <div>
                  <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                    <BarChart2 className="w-4 h-4 text-blue-600" />
                    Predicted Price Trajectory ({prediction.symbol} - {prediction.horizon} Trading Days)
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Multi-step recursive sequence forecasting starting from current price ₹
                    {prediction.currentPrice?.toFixed(2)}
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={handleTrainModel} className="flex items-center gap-1 text-xs">
                  <RefreshCw className="w-3.5 h-3.5" />
                  Retrain Model
                </Button>
              </div>

              <div className="h-72 w-full pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2563eb" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#2563eb" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#64748b' }} />
                    <YAxis
                      domain={['auto', 'auto']}
                      tick={{ fontSize: 11, fill: '#64748b' }}
                      tickFormatter={(val) => `₹${val}`}
                    />
                    <Tooltip
                      formatter={(value: any) => [`₹${Number(value).toFixed(2)}`, 'Predicted Price']}
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff' }}
                    />
                    <Area type="monotone" dataKey="predictedPrice" stroke="#2563eb" strokeWidth={2.5} fillOpacity={1} fill="url(#colorPrice)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Model Specifications & Evaluation Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Architecture & Metrics */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                <h4 className="font-extrabold text-slate-900 text-sm pb-2 border-b border-slate-100 flex items-center justify-between">
                  <span>Actual Model Evaluation Metrics</span>
                  <Badge variant="primary">{prediction.modelType}</Badge>
                </h4>
                <div className="space-y-2.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Model Architecture</span>
                    <span className="font-bold text-slate-800">{prediction.modelType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Training Epochs</span>
                    <span className="font-bold text-slate-800">{prediction.trainingEpochs} Iterations</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Validation R² Score</span>
                    <span
                      className={`font-bold ${
                        (prediction.metrics?.r2 || 0) >= 0 ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      {prediction.metrics?.r2 !== undefined ? prediction.metrics.r2 : 'N/A'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Mean Absolute Error (MAE)</span>
                    <span className="font-bold text-slate-800">
                      ₹{prediction.metrics?.mae} ({prediction.metrics?.mape}%)
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Root Mean Squared Error (RMSE)</span>
                    <span className="font-bold text-slate-800">₹{prediction.metrics?.rmse}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Lookback Sequence Length</span>
                    <span className="font-bold text-slate-800">{prediction.sequenceLength} Trading Days</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Training Sequences</span>
                    <span className="font-bold text-slate-800">{prediction.trainingSamples} Samples</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Model Training Date</span>
                    <span className="font-semibold text-slate-600">{prediction.trainingDate}</span>
                  </div>
                </div>
              </div>

              {/* Technical Features Used */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                <h4 className="font-extrabold text-slate-900 text-sm pb-2 border-b border-slate-100 flex items-center justify-between">
                  <span>Input Feature Vector (13 Features)</span>
                  <Badge variant="secondary">Calculated Features</Badge>
                </h4>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {prediction.featuresUsed?.map((feat) => (
                    <div key={feat} className="p-2 bg-slate-50 rounded-xl border border-slate-100 flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span className="font-semibold text-slate-700">{feat}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Engine Connected Footer */}
            <div className="p-4 bg-slate-900 text-white rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
              <div className="flex items-center gap-2.5">
                <Cpu className="w-5 h-5 text-blue-400 shrink-0" />
                <span>
                  LSTM Prediction Model Active for <span className="font-bold text-sky-400">{prediction.symbol}</span>. Real-time sequence inferencing via FastAPI backend.
                </span>
              </div>
              <Button variant="secondary" size="sm" onClick={() => onNavigate('dashboard')}>
                Return to Dashboard
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </AppLayout>
  );
};

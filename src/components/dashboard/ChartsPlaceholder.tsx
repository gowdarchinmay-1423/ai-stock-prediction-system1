/**
 * @file components/dashboard/ChartsPlaceholder.tsx
 * Interactive Recharts chart displaying real historical stock price trajectory and real LSTM 30-day forecast.
 */

import React, { useState, useEffect } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import stockService from '../../services/stockService';
import predictionService from '../../services/predictionService';
import { TrendingUp, Loader2, AlertCircle } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

const SUPPORTED_STOCKS = ['INFY', 'RELIANCE', 'TCS', 'HDFCBANK'];

interface ChartDataPoint {
  date: string;
  price?: number | null;
  predictedPrice?: number | null;
}

interface Props {
  initialSymbol?: string;
}

export const ChartsPlaceholder: React.FC<Props> = ({ initialSymbol = 'INFY' }) => {
  const [selectedStock, setSelectedStock] = useState<string>(initialSymbol);
  const [timeframe, setTimeframe] = useState<'1M' | '3M' | '6M' | '1Y'>('3M');
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialSymbol && SUPPORTED_STOCKS.includes(initialSymbol.toUpperCase())) {
      setSelectedStock(initialSymbol.toUpperCase());
    }
  }, [initialSymbol]);

  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      setIsLoading(true);
      setError(null);

      const periodMap: Record<string, string> = {
        '1M': '1mo',
        '3M': '3mo',
        '6M': '6mo',
        '1Y': '1y',
      };
      const period = periodMap[timeframe] || '3mo';

      try {
        // Parallel fetch of real stock history and real LSTM prediction
        const [historyRes, predRes] = await Promise.allSettled([
          stockService.getStockHistory(selectedStock, period, '1d'),
          predictionService.getPrediction(selectedStock, 30),
        ]);

        if (!isMounted) return;

        const points: ChartDataPoint[] = [];

        // 1. Process Historical OHLCV data
        if (historyRes.status === 'fulfilled' && Array.isArray(historyRes.value) && historyRes.value.length > 0) {
          const rawHist = historyRes.value;
          // Downsample if dataset is too dense for clean chart rendering
          const step = rawHist.length > 60 ? Math.ceil(rawHist.length / 60) : 1;

          for (let i = 0; i < rawHist.length; i += step) {
            const h = rawHist[i];
            const d = new Date(h.date);
            const dateStr = isNaN(d.getTime())
              ? h.date
              : d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });

            points.push({
              date: dateStr,
              price: Math.round((h.close || h.price || 0) * 100) / 100,
              predictedPrice: null,
            });
          }

          // Ensure the very latest point is included
          const lastRaw = rawHist[rawHist.length - 1];
          if (points.length === 0 || points[points.length - 1].price !== lastRaw.close) {
            const d = new Date(lastRaw.date);
            const dateStr = isNaN(d.getTime())
              ? lastRaw.date
              : d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
            points.push({
              date: dateStr,
              price: Math.round(lastRaw.close * 100) / 100,
              predictedPrice: null,
            });
          }
        }

        // 2. Process LSTM Prediction Forecast trajectory
        if (predRes.status === 'fulfilled' && predRes.value && predRes.value.status === 'SUCCESS') {
          const pred = predRes.value;

          // Connect the last historical point with the prediction starting line
          if (points.length > 0 && points[points.length - 1].price !== undefined) {
            points[points.length - 1].predictedPrice = points[points.length - 1].price;
          }

          if (Array.isArray(pred.forecast) && pred.forecast.length > 0) {
            // Pick steps at regular intervals (e.g. every 3 days)
            const forecastSteps = pred.forecast.filter((_, idx) => idx % 3 === 0 || idx === pred.forecast!.length - 1);

            forecastSteps.forEach((step) => {
              points.push({
                date: `+${step.step}d`,
                price: null,
                predictedPrice: Math.round(step.predictedPrice * 100) / 100,
              });
            });
          }
        }

        if (points.length === 0) {
          setError(`No historical price data available for ${selectedStock}.`);
        } else {
          setChartData(points);
        }
      } catch (err: any) {
        console.error('[ChartsPlaceholder] Error loading chart data:', err);
        setError('Unable to load chart data from backend.');
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, [selectedStock, timeframe]);

  // Calculate dynamic min/max for y-axis
  const validPrices = chartData
    .flatMap((p) => [p.price, p.predictedPrice])
    .filter((v): v is number => typeof v === 'number' && !isNaN(v));
  const minPrice = validPrices.length > 0 ? Math.floor(Math.min(...validPrices) * 0.98) : 'auto';
  const maxPrice = validPrices.length > 0 ? Math.ceil(Math.max(...validPrices) * 1.02) : 'auto';

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-blue-600" /> Historical Price vs. LSTM 30D Forecast
            </h3>
            <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200/60">
              NSE
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Real market OHLCV trajectory coupled with neural sequence prediction
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Stock Ticker Selector */}
          <div className="flex items-center bg-slate-100 p-0.5 rounded-xl text-xs font-semibold">
            {SUPPORTED_STOCKS.map((sym) => (
              <button
                key={sym}
                onClick={() => setSelectedStock(sym)}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  selectedStock === sym
                    ? 'bg-white text-blue-600 shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {sym}
              </button>
            ))}
          </div>

          {/* Timeframe Buttons */}
          <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-xl text-xs font-semibold">
            {(['1M', '3M', '6M', '1Y'] as const).map((tf) => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  timeframe === tf
                    ? 'bg-white text-blue-600 shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Chart Container */}
      <div className="h-72 w-full relative">
        {isLoading && (
          <div className="absolute inset-0 bg-white/70 backdrop-blur-2xs flex items-center justify-center z-10">
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-600">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Loading {selectedStock} trajectory...</span>
            </div>
          </div>
        )}

        {error && !isLoading ? (
          <div className="h-full flex items-center justify-center">
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2 text-xs text-rose-800">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
            >
              <defs>
                <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563EB" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#2563EB" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="colorForecast" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#38BDF8" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#38BDF8" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
              <XAxis dataKey="date" stroke="#94A3B8" fontSize={11} tickLine={false} />
              <YAxis
                stroke="#94A3B8"
                fontSize={11}
                tickLine={false}
                domain={[minPrice, maxPrice]}
                tickFormatter={(v) => `₹${Number(v).toLocaleString('en-IN')}`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0F172A',
                  borderColor: '#334155',
                  borderRadius: '12px',
                  color: '#FFF',
                  fontSize: '12px',
                  boxShadow: '0 10px 15px -3px rgba(0,0,0,0.3)',
                }}
                formatter={(value: any, name: any) => [
                  value !== null && value !== undefined
                    ? formatCurrency(Number(value))
                    : '—',
                  name,
                ]}
              />
              <Legend
                verticalAlign="top"
                height={32}
                iconType="circle"
                wrapperStyle={{ fontSize: '12px', color: '#475569' }}
              />
              <Area
                type="monotone"
                dataKey="price"
                name={`${selectedStock} Actual Price`}
                stroke="#2563EB"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#colorPrice)"
                connectNulls
              />
              <Area
                type="monotone"
                dataKey="predictedPrice"
                name="LSTM 30D Forecast"
                stroke="#38BDF8"
                strokeWidth={2}
                strokeDasharray="4 4"
                fillOpacity={1}
                fill="url(#colorForecast)"
                connectNulls
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};

/**
 * @file constants/mockData.ts
 * Realistic FinTech mock data for Phase 1 & Phase 2 Frontend UI presentation.
 */

import { UserProfile, StockItem, MarketIndex, ActivityItem, PortfolioSummary, AiRecommendation, RiskMetric } from '../types';

export const MOCK_USER: UserProfile = {
  id: 'usr_chinmay_01',
  name: 'Chinmay Gowda',
  email: 'chinmay.gowda@example.com',
  role: 'Portfolio Investor',
  riskTolerance: 'Moderate',
  riskPreference: 'Moderate',
  investmentExperience: 'Intermediate',
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
  joinedDate: 'August 2025',
  createdDate: '2025-08-15T08:00:00.000Z',
};

export const MOCK_PORTFOLIO_SUMMARY: PortfolioSummary = {
  totalValue: 148250.75,
  totalGain: 28410.20,
  totalGainPercent: 23.71,
  dailyChange: 1845.30,
  dailyChangePercent: 1.26,
  aiPredictedAnnualReturn: 18.4,
  riskScore: 34,
};

export const MOCK_MARKET_INDICES: MarketIndex[] = [
  {
    name: 'S&P 500',
    value: 5432.10,
    change: 32.45,
    changePercent: 0.60,
    sparkline: [5380, 5395, 5410, 5402, 5420, 5432],
  },
  {
    name: 'NASDAQ',
    value: 17890.40,
    change: 142.10,
    changePercent: 0.80,
    sparkline: [17650, 17720, 17800, 17750, 17840, 17890],
  },
  {
    name: 'NIFTY 50',
    value: 24510.80,
    change: -45.20,
    changePercent: -0.18,
    sparkline: [24600, 24580, 24550, 24520, 24540, 24510],
  },
  {
    name: 'AI Tech Index',
    value: 3240.15,
    change: 68.30,
    changePercent: 2.15,
    sparkline: [3100, 3140, 3180, 3190, 3210, 3240],
  },
];

export const MOCK_WATCHLIST: StockItem[] = [
  {
    symbol: 'RELIANCE',
    name: 'Reliance Industries Ltd.',
    price: 1280.00,
    change: 2.00,
    changePercent: 0.16,
    volume: '12.4M',
    marketCap: '₹17.32T',
    sector: 'Energy & Retail',
    currency: 'INR',
    aiSignal: 'BUY',
    aiConfidence: 91,
  },
  {
    symbol: 'TCS',
    name: 'Tata Consultancy Services Ltd.',
    price: 2295.60,
    change: 41.30,
    changePercent: 1.83,
    volume: '4.2M',
    marketCap: '₹8.30T',
    sector: 'Information Technology',
    currency: 'INR',
    aiSignal: 'BUY',
    aiConfidence: 89,
  },
  {
    symbol: 'INFY',
    name: 'Infosys Ltd.',
    price: 1079.20,
    change: 38.30,
    changePercent: 3.68,
    volume: '8.1M',
    marketCap: '₹4.48T',
    sector: 'Information Technology',
    currency: 'INR',
    aiSignal: 'BUY',
    aiConfidence: 92,
  },
  {
    symbol: 'HDFCBANK',
    name: 'HDFC Bank Ltd.',
    price: 739.55,
    change: -3.25,
    changePercent: -0.44,
    volume: '15.6M',
    marketCap: '₹12.10T',
    sector: 'Financial Services',
    currency: 'INR',
    aiSignal: 'HOLD',
    aiConfidence: 78,
  },
  {
    symbol: 'SBIN',
    name: 'State Bank of India',
    price: 1020.60,
    change: 5.60,
    changePercent: 0.55,
    volume: '10.8M',
    marketCap: '₹9.11T',
    sector: 'Banking',
    currency: 'INR',
    aiSignal: 'BUY',
    aiConfidence: 86,
  },
  {
    symbol: 'ITC',
    name: 'ITC Ltd.',
    price: 285.85,
    change: 2.40,
    changePercent: 0.85,
    volume: '9.3M',
    marketCap: '₹3.56T',
    sector: 'Consumer Goods',
    currency: 'INR',
    aiSignal: 'BUY',
    aiConfidence: 84,
  },
  {
    symbol: 'ANGELONE',
    name: 'Angel One Limited',
    price: 304.20,
    change: -3.75,
    changePercent: -1.22,
    volume: '7.60M',
    marketCap: '₹27,789Cr',
    sector: 'Financial Services',
    currency: 'INR',
    aiSignal: 'BUY',
    aiConfidence: 88,
  },
];

export const MOCK_RECENT_ACTIVITIES: ActivityItem[] = [
  {
    id: 'act-1',
    type: 'PREDICTION_UPDATE',
    symbol: 'NVDA',
    title: 'AI Prediction Model Re-calibrated',
    description: 'LSTM neural net boosted 30-day forecast accuracy to 91.4% for NVDA',
    timestamp: '10 mins ago',
  },
  {
    id: 'act-2',
    type: 'REBALANCE',
    title: 'Portfolio Rebalanced',
    description: 'Auto-adjusted weight: Increased Tech ETF (+3%), decreased High Risk Equities (-3%)',
    timestamp: '2 hours ago',
    amount: '₹4,200',
  },
  {
    id: 'act-3',
    type: 'BUY',
    symbol: 'MSFT',
    title: 'Executed Buy Signal',
    description: 'Acquired 10 shares based on Sharpe Ratio optimization threshold',
    timestamp: '1 day ago',
    amount: '₹4,489',
  },
  {
    id: 'act-4',
    type: 'PREDICTION_UPDATE',
    symbol: 'TSLA',
    title: 'Risk Alert Triggered',
    description: 'Increased volatility metrics detected; AI generated hedge recommendation',
    timestamp: '2 days ago',
  },
];

export const MOCK_AI_RECOMMENDATIONS: AiRecommendation[] = [
  {
    id: 'rec-1',
    symbol: 'NVDA',
    companyName: 'NVIDIA Corp',
    action: 'Strong Buy',
    targetPrice: 145.00,
    currentPrice: 128.50,
    confidence: 94,
    rationale: 'High momentum score with transformer-based sentiment analysis alignment.',
    horizon: '30 Days',
  },
  {
    id: 'rec-2',
    symbol: 'GOOGL',
    companyName: 'Alphabet Inc',
    action: 'Accumulate',
    targetPrice: 198.00,
    currentPrice: 182.30,
    confidence: 88,
    rationale: 'Undervalued P/E ratio relative to historical cloud growth trajectory.',
    horizon: '60 Days',
  },
  {
    id: 'rec-3',
    symbol: 'TSLA',
    companyName: 'Tesla Inc',
    action: 'Reduce Risk',
    targetPrice: 210.00,
    currentPrice: 248.20,
    confidence: 83,
    rationale: 'Elevated downside volatility & short-term margin compression forecast.',
    horizon: '14 Days',
  },
];

export const MOCK_CHART_PERFORMANCE_DATA = [
  { date: 'Jan', Portfolio: 100000, Benchmark: 100000, AiPredicted: 100000 },
  { date: 'Feb', Portfolio: 105400, Benchmark: 102100, AiPredicted: 106200 },
  { date: 'Mar', Portfolio: 112000, Benchmark: 104500, AiPredicted: 113500 },
  { date: 'Apr', Portfolio: 109800, Benchmark: 103200, AiPredicted: 111000 },
  { date: 'May', Portfolio: 121500, Benchmark: 107800, AiPredicted: 123000 },
  { date: 'Jun', Portfolio: 132400, Benchmark: 111200, AiPredicted: 134500 },
  { date: 'Jul', Portfolio: 148250, Benchmark: 114800, AiPredicted: 150000 },
];

export const MOCK_PORTFOLIO_ALLOCATION_DATA = [
  { name: 'Tech Giants', value: 45, color: '#2563EB' },
  { name: 'AI & Semiconductors', value: 25, color: '#38BDF8' },
  { name: 'Index Funds', value: 15, color: '#0F172A' },
  { name: 'Cash / Liquid', value: 10, color: '#64748B' },
  { name: 'Hedge / Fixed Income', value: 5, color: '#10B981' },
];

export const MOCK_RISK_METRICS: RiskMetric[] = [
  {
    title: 'Sharpe Ratio',
    value: 2.14,
    benchmark: 1.45,
    status: 'optimal',
    description: 'Excess return per unit of total risk. Higher than market average.',
  },
  {
    title: 'Portfolio Beta',
    value: 0.92,
    benchmark: 1.00,
    status: 'optimal',
    description: 'Overall volatility relative to the broader market index.',
  },
  {
    title: 'Max Drawdown',
    value: '-8.4%',
    benchmark: '-14.2%',
    status: 'optimal',
    description: 'Maximum peak-to-trough decline over the past 12-month window.',
  },
  {
    title: 'Value at Risk (VaR 95%)',
    value: '₹2,450',
    benchmark: '₹4,100',
    status: 'optimal',
    description: 'Estimated maximum potential daily loss with 95% statistical confidence.',
  },
];

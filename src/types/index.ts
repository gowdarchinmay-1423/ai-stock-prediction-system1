/**
 * @file types/index.ts
 * Centralized Type Definitions for the AI-Powered Stock Prediction and Portfolio Allocation System.
 * Clean, production-grade domain types for User, Auth, Stock, Prediction, Portfolio, RiskAnalysis, Transaction, Watchlist, and Supabase Database Schemas.
 */

export * from './database';

// ==========================================
// 1. ROUTING TYPES
// ==========================================
export type PageRoute = 
  | 'landing'
  | 'login'
  | 'register'
  | 'dashboard'
  | 'stock-details'
  | 'portfolio'
  | 'prediction'
  | 'risk-analysis'
  | 'watchlist'
  | 'profile'
  | '404';

// ==========================================
// 2. USER & AUTH TYPES
// ==========================================
export type RiskPreference = 'Conservative' | 'Moderate' | 'Aggressive';
export type InvestmentExperience = 'Beginner' | 'Intermediate' | 'Advanced';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  riskTolerance: RiskPreference;
  riskPreference: RiskPreference;
  investmentExperience: InvestmentExperience;
  avatarUrl: string;
  joinedDate: string;
  createdDate: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  riskPreference: RiskPreference;
  riskTolerance: RiskPreference;
  investmentExperience: InvestmentExperience;
  avatarUrl: string;
  createdDate: string;
  joinedDate: string;
}

export interface AuthState {
  user: UserProfile | null;
  session: any | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterCredentials {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  riskPreference: RiskPreference;
  investmentExperience: InvestmentExperience;
}

// ==========================================
// 3. STOCK & MARKET TYPES
// ==========================================
export interface StockItem {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  volume: string;
  marketCap: string;
  rawMarketCap?: number;
  sector: string;
  currency?: string;
  aiSignal?: 'BUY' | 'SELL' | 'HOLD';
  aiConfidence?: number;
}

export interface StockSearchResult {
  symbol: string;
  displaySymbol: string;
  name: string;
  exchange: string;
  type: string;
}

export interface StockDetails extends StockItem {
  description: string;
  peRatio: number;
  pbRatio: number;
  dividendYield: number;
  high52Week: number;
  low52Week: number;
  beta: number;
  historicalPrices: { date: string; open: number; high: number; low: number; close: number; volume: number }[];
}

export interface MarketIndex {
  name: string;
  value?: number;
  price?: number;
  symbol?: string;
  change: number;
  changePercent: number;
  sparkline?: number[];
}

// ==========================================
// 4. PREDICTION TYPES (Real LSTM Model Schema)
// ==========================================
export interface ForecastStep {
  step: number;
  predictedPrice: number;
}

export interface RealModelMetrics {
  mae: number;
  rmse: number;
  r2: number;
  mape: number;
}

export interface RealPredictionResponse {
  status: 'SUCCESS' | 'MODEL_NOT_TRAINED' | 'ERROR';
  symbol: string;
  resolvedSymbol?: string;
  currentPrice?: number;
  horizon?: number;
  forecast?: ForecastStep[];
  finalPredictedPrice?: number;
  predictedReturnPercent?: number;
  signal?: 'BUY' | 'HOLD' | 'SELL';
  modelType?: string;
  sequenceLength?: number;
  featuresUsed?: string[];
  trainingDate?: string;
  trainingEpochs?: number;
  trainingSamples?: number;
  metrics?: RealModelMetrics;
  message?: string;
}

export interface TrainModelResponse {
  status: string;
  message: string;
  metadata?: any;
}

export interface AiRecommendation {
  id: string;
  symbol: string;
  companyName: string;
  action: 'Strong Buy' | 'Accumulate' | 'Hold' | 'Reduce Risk';
  targetPrice: number;
  currentPrice: number;
  confidence: number;
  rationale: string;
  horizon: string;
}

export interface ModelPrediction {
  id: string;
  symbol: string;
  predictedPrice: number;
  currentPrice: number;
  predictedReturnPercent: number;
  horizonDays: number;
  confidenceInterval?: { lower: number; upper: number };
  modelType: string;
  updatedAt: string;
}

// ==========================================
// 5. PORTFOLIO ALLOCATION TYPES
// ==========================================
export interface PortfolioSummary {
  totalValue: number;
  totalGain: number;
  totalGainPercent: number;
  dailyChange: number;
  dailyChangePercent: number;
  aiPredictedAnnualReturn: number;
  riskScore: number; // 1-100
}

export interface PortfolioPosition {
  id: string;
  symbol: string;
  companyName: string;
  shares: number;
  avgCostPrice: number;
  currentPrice: number;
  totalValue: number;
  totalGain: number;
  gainPercent: number;
  allocationPercent: number;
  targetAllocationPercent: number;
}

export interface AssetAllocation {
  category: string;
  percentage: number;
  value: number;
  color: string;
}

export type PortfolioRiskProfile = 'conservative' | 'moderate' | 'aggressive';

export interface PortfolioOptimizeRequest {
  capital: number;
  risk_profile: PortfolioRiskProfile;
  symbols: string[];
}

export interface RealStockAllocation {
  symbol: string;
  weight: number;
  allocation: number;
  expectedReturn: number;
  currentPrice?: number | null;
  sector?: string;
}

export interface RealPortfolioSummary {
  totalCapital: number;
  expectedReturnPercent: number;
  expectedReturn30dPercent?: number;
  expectedAnnualizedReturnPercent?: number;
  expectedVolatilityPercent: number;
  sharpeRatio: number;
  diversificationScore: number;
}

export interface RealPortfolioOptimizationResponse {
  status: string;
  summary: RealPortfolioSummary;
  allocations: RealStockAllocation[];
  covarianceMatrix?: Record<string, Record<string, number>>;
  message?: string;
}

// ==========================================
// 6. RISK ANALYSIS TYPES
// ==========================================
export interface RiskMetric {
  title: string;
  value: string | number;
  benchmark: string | number;
  status: 'optimal' | 'moderate' | 'warning';
  description: string;
}

export interface StressTestResult {
  scenarioName: string;
  marketImpactPercent: number;
  portfolioImpactPercent: number;
  estimatedDrawdown: number;
  description: string;
}

export interface StockWeightItem {
  symbol: string;
  weight: number;
}

export interface RiskAnalyzeRequest {
  capital: number;
  allocations: StockWeightItem[];
}

export interface RealRiskMetrics {
  sharpeRatio: number;
  portfolioBeta: number;
  maxDrawdownPercent: number;
  var95Percent: number;
  var95Amount: number;
  annualizedVolatilityPercent: number;
  annualizedReturnPercent?: number | null;
}

export interface RealRiskAssessment {
  riskScore: number;
  riskLevel: 'Low Risk' | 'Moderate Risk' | 'High Risk' | string;
  methodologyNote?: string | null;
}

export interface RealStressTestResult {
  name: string;
  marketShockPercent: number;
  portfolioImpactPercent: number;
  portfolioImpactAmount: number;
  explanation: string;
}

export interface RealAnalyzedHolding {
  symbol: string;
  weight: number;
  allocationAmount: number;
  assetBeta?: number | null;
  annualizedVolatilityPercent?: number | null;
}

export interface RealRiskAnalysisResponse {
  status: string;
  capital: number;
  metrics: RealRiskMetrics;
  riskAssessment: RealRiskAssessment;
  stressTests: RealStressTestResult[];
  analyzedHoldings?: RealAnalyzedHolding[];
  message?: string;
}

// ==========================================
// 7. TRANSACTION & ACTIVITY TYPES
// ==========================================
export interface ActivityItem {
  id: string;
  type: 'BUY' | 'SELL' | 'REBALANCE' | 'PREDICTION_UPDATE';
  symbol?: string;
  title: string;
  description: string;
  timestamp: string;
  amount?: string;
}

export interface Transaction {
  id: string;
  type: 'BUY' | 'SELL';
  symbol: string;
  shares: number;
  pricePerShare: number;
  totalAmount: number;
  executedAt: string;
  status: 'COMPLETED' | 'PENDING' | 'CANCELLED';
}

// ==========================================
// 8. WATCHLIST TYPES
// ==========================================
export interface WatchlistItem {
  id: string;
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  addedAt: string;
  aiTargetPrice?: number;
  aiSignal?: 'BUY' | 'SELL' | 'HOLD';
}

// ==========================================
// 9. API COMMON RESPONSE TYPES
// ==========================================
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  errors?: string[];
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
  };
}

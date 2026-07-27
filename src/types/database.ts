/**
 * @file types/database.ts
 * Supabase Database Schema Interfaces and Row Definitions.
 * Aligned with PostgreSQL relational tables in `supabase/schema/`.
 */

export type RiskPreferenceDb = 'Conservative' | 'Moderate' | 'Aggressive';
export type InvestmentExperienceDb = 'Beginner' | 'Intermediate' | 'Advanced';

// 1. User Profiles Table Schema
export interface DbProfile {
  id: string; // References auth.users(id)
  name: string;
  email: string;
  role: string;
  risk_preference: RiskPreferenceDb;
  investment_experience: InvestmentExperienceDb;
  avatar_url?: string | null;
  joined_date?: string | null;
  created_at: string;
  updated_at: string;
}

// 2. Watchlist Table Schema
export interface DbWatchlist {
  id: string;
  user_id: string; // References profiles(id)
  symbol: string;
  name: string;
  price: number;
  change: number;
  change_percent: number;
  sector?: string | null;
  ai_signal?: 'BUY' | 'SELL' | 'HOLD' | null;
  ai_target_price?: number | null;
  ai_confidence?: number | null;
  market_cap?: string | null;
  volume?: string | null;
  created_at: string;
}

// 3. Portfolio Positions Table Schema
export interface DbPortfolioPosition {
  id: string;
  user_id: string; // References profiles(id)
  symbol: string;
  company_name: string;
  shares: number;
  avg_cost_price: number;
  current_price: number;
  allocation_percent: number;
  target_allocation_percent?: number | null;
  created_at: string;
  updated_at: string;
}

// 4. Portfolio Summary Table Schema
export interface DbPortfolioSummary {
  id: string;
  user_id: string; // References profiles(id)
  total_value: number;
  total_gain: number;
  total_gain_percent: number;
  daily_change: number;
  daily_change_percent: number;
  ai_predicted_annual_return: number;
  risk_score: number;
  updated_at: string;
}

// 5. Predictions Table Schema
export interface DbPrediction {
  id: string;
  symbol: string;
  company_name?: string | null;
  predicted_price: number;
  current_price: number;
  predicted_return_percent: number;
  horizon_days: number;
  lower_bound: number;
  upper_bound: number;
  model_type: 'LSTM' | 'XGBoost' | 'Transformer' | 'Ensemble';
  ai_action?: 'Strong Buy' | 'Accumulate' | 'Hold' | 'Reduce Risk' | null;
  confidence: number;
  rationale?: string | null;
  created_at: string;
  updated_at: string;
}

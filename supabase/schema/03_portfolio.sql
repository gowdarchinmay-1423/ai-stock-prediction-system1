-- ====================================================================
-- SUPABASE POSTGRESQL SCHEMA: PORTFOLIO TABLES
-- Project: AI-Powered Stock Prediction and Portfolio Allocation System
-- Module: 03_portfolio.sql
-- ====================================================================

-- 1. Create Portfolio Summary Table
CREATE TABLE IF NOT EXISTS public.portfolio_summary (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  total_value NUMERIC(14, 2) NOT NULL DEFAULT 100000.00,
  total_gain NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
  total_gain_percent NUMERIC(6, 2) NOT NULL DEFAULT 0.00,
  daily_change NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
  daily_change_percent NUMERIC(6, 2) NOT NULL DEFAULT 0.00,
  ai_predicted_annual_return NUMERIC(5, 2) DEFAULT 15.00,
  risk_score INT DEFAULT 35 CHECK (risk_score BETWEEN 1 AND 100),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Create Portfolio Positions Table
CREATE TABLE IF NOT EXISTS public.portfolio_positions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  symbol VARCHAR(12) NOT NULL,
  company_name TEXT NOT NULL,
  shares NUMERIC(12, 4) NOT NULL DEFAULT 0,
  avg_cost_price NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  current_price NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  allocation_percent NUMERIC(5, 2) NOT NULL DEFAULT 0.00,
  target_allocation_percent NUMERIC(5, 2),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT unique_user_portfolio_symbol UNIQUE(user_id, symbol)
);

-- 3. Create Indexes
CREATE INDEX IF NOT EXISTS idx_portfolio_positions_user ON public.portfolio_positions(user_id);

-- 4. Enable RLS
ALTER TABLE public.portfolio_summary ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_positions ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policies for Portfolio Summary
CREATE POLICY "Users can view own portfolio summary" 
ON public.portfolio_summary FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own portfolio summary" 
ON public.portfolio_summary FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own portfolio summary" 
ON public.portfolio_summary FOR UPDATE 
USING (auth.uid() = user_id);

-- 6. RLS Policies for Portfolio Positions
CREATE POLICY "Users can view own positions" 
ON public.portfolio_positions FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own positions" 
ON public.portfolio_positions FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own positions" 
ON public.portfolio_positions FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own positions" 
ON public.portfolio_positions FOR DELETE 
USING (auth.uid() = user_id);

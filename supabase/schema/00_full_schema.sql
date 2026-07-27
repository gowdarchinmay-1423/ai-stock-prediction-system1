-- ====================================================================
-- UNIFIED SUPABASE POSTGRESQL SCHEMA FOR PRODUCTION
-- AI-Powered Stock Prediction and Portfolio Allocation System
-- Folder: supabase/schema/00_full_schema.sql
-- ====================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- --------------------------------------------------------------------
-- 1. PROFILES TABLE
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  role TEXT DEFAULT 'Academic Researcher',
  risk_preference TEXT NOT NULL DEFAULT 'Moderate' CHECK (risk_preference IN ('Conservative', 'Moderate', 'Aggressive')),
  investment_experience TEXT NOT NULL DEFAULT 'Intermediate' CHECK (investment_experience IN ('Beginner', 'Intermediate', 'Advanced')),
  avatar_url TEXT DEFAULT 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250',
  joined_date TEXT DEFAULT TO_CHAR(NOW(), 'Mon YYYY'),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- --------------------------------------------------------------------
-- 2. WATCHLIST TABLE
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.watchlist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  symbol VARCHAR(12) NOT NULL,
  name TEXT NOT NULL,
  price NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  change NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  change_percent NUMERIC(6, 2) NOT NULL DEFAULT 0.00,
  sector TEXT DEFAULT 'General',
  ai_signal VARCHAR(10) CHECK (ai_signal IN ('BUY', 'SELL', 'HOLD')),
  ai_target_price NUMERIC(12, 2),
  ai_confidence NUMERIC(5, 2),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT unique_user_symbol UNIQUE(user_id, symbol)
);

CREATE INDEX IF NOT EXISTS idx_watchlist_user_id ON public.watchlist(user_id);
CREATE INDEX IF NOT EXISTS idx_watchlist_symbol ON public.watchlist(symbol);

ALTER TABLE public.watchlist ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own watchlist items" ON public.watchlist;
CREATE POLICY "Users can view own watchlist items" ON public.watchlist FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can add to own watchlist" ON public.watchlist;
CREATE POLICY "Users can add to own watchlist" ON public.watchlist FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own watchlist items" ON public.watchlist;
CREATE POLICY "Users can update own watchlist items" ON public.watchlist FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete from own watchlist" ON public.watchlist;
CREATE POLICY "Users can delete from own watchlist" ON public.watchlist FOR DELETE USING (auth.uid() = user_id);

-- --------------------------------------------------------------------
-- 3. PORTFOLIO TABLES
-- --------------------------------------------------------------------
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

CREATE INDEX IF NOT EXISTS idx_portfolio_positions_user ON public.portfolio_positions(user_id);

ALTER TABLE public.portfolio_summary ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_positions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own portfolio summary" ON public.portfolio_summary;
CREATE POLICY "Users can view own portfolio summary" ON public.portfolio_summary FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own portfolio summary" ON public.portfolio_summary;
CREATE POLICY "Users can insert own portfolio summary" ON public.portfolio_summary FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own portfolio summary" ON public.portfolio_summary;
CREATE POLICY "Users can update own portfolio summary" ON public.portfolio_summary FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view own positions" ON public.portfolio_positions;
CREATE POLICY "Users can view own positions" ON public.portfolio_positions FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own positions" ON public.portfolio_positions;
CREATE POLICY "Users can insert own positions" ON public.portfolio_positions FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own positions" ON public.portfolio_positions;
CREATE POLICY "Users can update own positions" ON public.portfolio_positions FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own positions" ON public.portfolio_positions;
CREATE POLICY "Users can delete own positions" ON public.portfolio_positions FOR DELETE USING (auth.uid() = user_id);

-- --------------------------------------------------------------------
-- 4. PREDICTIONS TABLE
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.predictions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  symbol VARCHAR(12) NOT NULL,
  company_name TEXT,
  predicted_price NUMERIC(12, 2) NOT NULL,
  current_price NUMERIC(12, 2) NOT NULL,
  predicted_return_percent NUMERIC(6, 2) NOT NULL,
  horizon_days INT NOT NULL DEFAULT 30,
  lower_bound NUMERIC(12, 2) NOT NULL,
  upper_bound NUMERIC(12, 2) NOT NULL,
  model_type VARCHAR(30) NOT NULL DEFAULT 'LSTM' CHECK (model_type IN ('LSTM', 'XGBoost', 'Transformer', 'Ensemble')),
  ai_action VARCHAR(20) CHECK (ai_action IN ('Strong Buy', 'Accumulate', 'Hold', 'Reduce Risk')),
  confidence NUMERIC(5, 2) NOT NULL DEFAULT 85.00,
  rationale TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_predictions_symbol ON public.predictions(symbol);
CREATE INDEX IF NOT EXISTS idx_predictions_model ON public.predictions(model_type);

ALTER TABLE public.predictions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read predictions" ON public.predictions;
CREATE POLICY "Public read predictions" ON public.predictions FOR SELECT USING (true);

-- --------------------------------------------------------------------
-- 5. AUTOMATED USER REGISTRATION TRIGGER
-- --------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email, risk_preference, investment_experience)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', SPLIT_PART(NEW.email, '@', 1)),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'risk_preference', 'Moderate'),
    COALESCE(NEW.raw_user_meta_data->>'investment_experience', 'Intermediate')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

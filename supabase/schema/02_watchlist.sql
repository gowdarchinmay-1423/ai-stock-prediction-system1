-- ====================================================================
-- SUPABASE POSTGRESQL SCHEMA: WATCHLIST TABLE
-- Project: AI-Powered Stock Prediction and Portfolio Allocation System
-- Module: 02_watchlist.sql
-- ====================================================================

-- 1. Create Watchlist Table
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

-- 2. Create Index for Fast User Lookups
CREATE INDEX IF NOT EXISTS idx_watchlist_user_id ON public.watchlist(user_id);
CREATE INDEX IF NOT EXISTS idx_watchlist_symbol ON public.watchlist(symbol);

-- 3. Enable Row Level Security (RLS)
ALTER TABLE public.watchlist ENABLE ROW LEVEL SECURITY;

-- 4. Create RLS Policies
CREATE POLICY "Users can view own watchlist items" 
ON public.watchlist FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can add to own watchlist" 
ON public.watchlist FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own watchlist items" 
ON public.watchlist FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete from own watchlist" 
ON public.watchlist FOR DELETE 
USING (auth.uid() = user_id);

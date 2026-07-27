-- ====================================================================
-- SUPABASE POSTGRESQL SCHEMA: PREDICTIONS TABLE
-- Project: AI-Powered Stock Prediction and Portfolio Allocation System
-- Module: 04_predictions.sql
-- ====================================================================

-- 1. Create Predictions Table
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

-- 2. Indexes for Quick Stock Symbol Queries
CREATE INDEX IF NOT EXISTS idx_predictions_symbol ON public.predictions(symbol);
CREATE INDEX IF NOT EXISTS idx_predictions_model ON public.predictions(model_type);

-- 3. Enable RLS
ALTER TABLE public.predictions ENABLE ROW LEVEL SECURITY;

-- 4. Public Read Policy (Stock predictions can be read by any authenticated or anonymous client)
CREATE POLICY "Public read predictions" 
ON public.predictions FOR SELECT 
USING (true);

-- 5. Service/Admin Write Policy
CREATE POLICY "Authenticated users insert predictions" 
ON public.predictions FOR INSERT 
WITH CHECK (auth.role() = 'authenticated' OR auth.role() = 'service_role');

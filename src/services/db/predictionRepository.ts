/**
 * @file services/db/predictionRepository.ts
 * Repository pattern implementation for Stock Predictions CRUD operations in Supabase.
 */

import supabase from '../../config/supabase';
import databaseService from './databaseService';
import { DbPrediction, AiRecommendation, ModelPrediction } from '../../types';
import { MOCK_AI_RECOMMENDATIONS } from '../../constants/mockData';

export class PredictionRepository {
  /**
   * Fetch all AI Recommendations from Supabase
   */
  public async getRecommendations(): Promise<AiRecommendation[]> {
    if (!databaseService.isConfigured() || !supabase) {
      return MOCK_AI_RECOMMENDATIONS;
    }

    const { data, error } = await databaseService.executeQuery<DbPrediction[]>(async () => {
      const res = await supabase!
        .from('predictions')
        .select('*')
        .not('ai_action', 'is', null)
        .order('confidence', { ascending: false });
      return res;
    });

    if (error || !data || data.length === 0) {
      return MOCK_AI_RECOMMENDATIONS;
    }

    return data.map((item) => ({
      id: item.id,
      symbol: item.symbol,
      companyName: item.company_name || item.symbol,
      action: item.ai_action || 'Hold',
      targetPrice: Number(item.predicted_price),
      currentPrice: Number(item.current_price),
      confidence: Number(item.confidence),
      rationale: item.rationale || 'AI Model quantitative signals indicate positive momentum.',
      horizon: `${item.horizon_days} Days`,
    }));
  }

  /**
   * Fetch Prediction model details for a specific stock symbol
   */
  public async getPredictionBySymbol(symbol: string): Promise<ModelPrediction | null> {
    if (!databaseService.isConfigured() || !supabase) {
      return {
        id: `pred_${symbol.toUpperCase()}`,
        symbol: symbol.toUpperCase(),
        predictedPrice: 215.50,
        currentPrice: 198.20,
        predictedReturnPercent: 8.73,
        horizonDays: 30,
        confidenceInterval: { lower: 202.00, upper: 228.00 },
        modelType: 'LSTM',
        updatedAt: new Date().toISOString(),
      };
    }

    const { data, error } = await databaseService.executeQuery<DbPrediction>(async () => {
      const res = await supabase!
        .from('predictions')
        .select('*')
        .eq('symbol', symbol.toUpperCase())
        .order('created_at', { ascending: false })
        .limit(1)
        .single();
      return res;
    });

    if (error || !data) {
      return null;
    }

    return {
      id: data.id,
      symbol: data.symbol,
      predictedPrice: Number(data.predicted_price),
      currentPrice: Number(data.current_price),
      predictedReturnPercent: Number(data.predicted_return_percent),
      horizonDays: data.horizon_days,
      confidenceInterval: { lower: Number(data.lower_bound), upper: Number(data.upper_bound) },
      modelType: data.model_type,
      updatedAt: data.updated_at,
    };
  }

  /**
   * Save or Update a Model Prediction record
   */
  public async savePrediction(prediction: Omit<DbPrediction, 'id' | 'created_at' | 'updated_at'>): Promise<boolean> {
    if (!databaseService.isConfigured() || !supabase) {
      return true;
    }

    const { error } = await databaseService.executeQuery(async () => {
      const res = await supabase!
        .from('predictions')
        .insert({
          ...prediction,
          updated_at: new Date().toISOString(),
        });
      return res;
    });

    return error === null;
  }
}

export const predictionRepository = new PredictionRepository();
export default predictionRepository;

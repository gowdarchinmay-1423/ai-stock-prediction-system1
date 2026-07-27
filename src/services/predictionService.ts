/**
 * @file services/predictionService.ts
 * Stock Prediction API Service (Placeholder architecture for ML/LSTM Models in future phase).
 */

import apiService from './apiService';
import { AiRecommendation, ModelPrediction } from '../types';
import { MOCK_AI_RECOMMENDATIONS } from '../constants/mockData';

export class PredictionService {
  /**
   * Fetch AI Recommendations
   * FastAPI Endpoint: GET /api/v1/predictions/recommendations
   */
  public async getRecommendations(): Promise<AiRecommendation[]> {
    try {
      return await apiService.get<AiRecommendation[]>('/predictions/recommendations');
    } catch (e) {
      return MOCK_AI_RECOMMENDATIONS;
    }
  }

  /**
   * Fetch ML Model Prediction for a specific stock
   * FastAPI Endpoint: GET /api/v1/predictions/models/{symbol}
   */
  public async getStockPrediction(symbol: string): Promise<ModelPrediction | null> {
    try {
      return await apiService.get<ModelPrediction>(`/predictions/models/${symbol}`);
    } catch (e) {
      return {
        id: `pred_${symbol}_${Date.now()}`,
        symbol: symbol.toUpperCase(),
        predictedPrice: 215.5,
        currentPrice: 198.2,
        predictedReturnPercent: 8.73,
        horizonDays: 30,
        confidenceInterval: { lower: 202.0, upper: 228.0 },
        modelType: 'LSTM',
        updatedAt: new Date().toISOString(),
      };
    }
  }
}

export const predictionService = new PredictionService();
export default predictionService;

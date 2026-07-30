/**
 * @file services/predictionService.ts
 * Real LSTM Stock Prediction Service connecting frontend to FastAPI ML endpoints.
 */

import apiService from './apiService';
import { RealPredictionResponse, TrainModelResponse } from '../types';

export class PredictionService {
  /**
   * Fetch Real LSTM Stock Price Prediction for a specific stock
   * FastAPI Endpoint: GET /api/v1/predictions/{symbol}?horizon={horizonDays}
   */
  public async getPrediction(symbol: string, horizonDays: number = 30): Promise<RealPredictionResponse> {
    const cleanSym = symbol.trim().toUpperCase().replace('.NS', '').replace('.BO', '');
    return await apiService.get<RealPredictionResponse>(`/predictions/${cleanSym}?horizon=${horizonDays}`);
  }

  /**
   * Train LSTM Model for a stock symbol
   * FastAPI Endpoint: POST /api/v1/predictions/train/{symbol}?epochs={epochs}
   */
  public async trainModel(symbol: string, epochs: number = 35): Promise<TrainModelResponse> {
    const cleanSym = symbol.trim().toUpperCase().replace('.NS', '').replace('.BO', '');
    return await apiService.post<TrainModelResponse>(`/predictions/train/${cleanSym}?epochs=${epochs}`, {});
  }

  /**
   * Get Trained Model Metadata & Real Metrics
   * FastAPI Endpoint: GET /api/v1/predictions/models/{symbol}
   */
  public async getModelMetadata(symbol: string): Promise<any> {
    const cleanSym = symbol.trim().toUpperCase().replace('.NS', '').replace('.BO', '');
    return await apiService.get<any>(`/predictions/models/${cleanSym}`);
  }

  /**
   * Check Prediction Engine Health
   * FastAPI Endpoint: GET /api/v1/predictions/health
   */
  public async getEngineHealth(): Promise<any> {
    return await apiService.get<any>('/predictions/health');
  }
}

export const predictionService = new PredictionService();
export default predictionService;

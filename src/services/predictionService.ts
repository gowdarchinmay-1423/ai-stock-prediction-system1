/**
 * @file services/predictionService.ts
 * Real LSTM Stock Prediction Service connecting frontend to FastAPI ML endpoints.
 */

import apiService from './apiService';
import { RealPredictionResponse, TrainModelResponse } from '../types';

export class PredictionService {
  private cache = new Map<string, { data: RealPredictionResponse; timestamp: number }>();
  private inFlight = new Map<string, Promise<RealPredictionResponse>>();
  private readonly CACHE_TTL_MS = 3 * 60 * 1000; // 3 minutes

  public clearCache(symbol?: string): void {
    if (symbol) {
      const cleanSym = symbol.trim().toUpperCase().replace('.NS', '').replace('.BO', '');
      for (const key of this.cache.keys()) {
        if (key.startsWith(cleanSym)) {
          this.cache.delete(key);
        }
      }
    } else {
      this.cache.clear();
    }
  }

  /**
   * Fetch Real LSTM Stock Price Prediction for a specific stock
   * FastAPI Endpoint: GET /api/v1/predictions/{symbol}?horizon={horizonDays}
   */
  public async getPrediction(symbol: string, horizonDays: number = 30): Promise<RealPredictionResponse> {
    const cleanSym = symbol.trim().toUpperCase().replace('.NS', '').replace('.BO', '');
    const cacheKey = `${cleanSym}_${horizonDays}`;

    // Return cached prediction if fresh
    const cached = this.cache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < this.CACHE_TTL_MS) {
      return cached.data;
    }

    // Deduplicate concurrent inflight requests for the exact same symbol and horizon
    if (this.inFlight.has(cacheKey)) {
      return await this.inFlight.get(cacheKey)!;
    }

    const fetchPromise = (async () => {
      try {
        const result = await apiService.get<RealPredictionResponse>(`/predictions/${cleanSym}?horizon=${horizonDays}`);
        if (result && result.status === 'SUCCESS') {
          this.cache.set(cacheKey, { data: result, timestamp: Date.now() });
        }
        return result;
      } finally {
        this.inFlight.delete(cacheKey);
      }
    })();

    this.inFlight.set(cacheKey, fetchPromise);
    return await fetchPromise;
  }

  /**
   * Train LSTM Model for a stock symbol
   * FastAPI Endpoint: POST /api/v1/predictions/train/{symbol}?epochs={epochs}
   */
  public async trainModel(symbol: string, epochs: number = 35): Promise<TrainModelResponse> {
    const cleanSym = symbol.trim().toUpperCase().replace('.NS', '').replace('.BO', '');
    this.clearCache(cleanSym);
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

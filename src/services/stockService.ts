/**
 * @file services/stockService.ts
 * Real Stock & Market Data API Service connected to FastAPI Python Backend.
 */

import apiService from './apiService';
import { StockDetails, MarketIndex } from '../types';

export class StockService {
  /**
   * Fetch individual stock details by symbol from FastAPI backend
   * FastAPI Endpoint: GET /api/v1/stocks/{symbol}
   */
  public async getStockDetails(symbol: string): Promise<StockDetails | null> {
    try {
      return await apiService.get<StockDetails>(`/stocks/${encodeURIComponent(symbol)}`);
    } catch (e) {
      console.error(`[StockService] Error fetching stock details for '${symbol}':`, e);
      return null;
    }
  }

  /**
   * Fetch stock history for charts and ML predictions from FastAPI backend
   * FastAPI Endpoint: GET /api/v1/stocks/{symbol}/history
   */
  public async getStockHistory(symbol: string, period = '1y', interval = '1d'): Promise<any[]> {
    try {
      return await apiService.get<any[]>(`/stocks/${encodeURIComponent(symbol)}/history?period=${period}&interval=${interval}`);
    } catch (e) {
      console.error(`[StockService] Error fetching stock history for '${symbol}':`, e);
      return [];
    }
  }

  /**
   * Search stock symbols with priority for Indian NSE stocks
   * FastAPI Endpoint: GET /api/v1/stocks/search?q=...
   */
  public async searchStocks(query: string): Promise<any[]> {
    try {
      return await apiService.get<any[]>(`/stocks/search?q=${encodeURIComponent(query)}`);
    } catch (e) {
      console.error(`[StockService] Error searching stock query '${query}':`, e);
      return [];
    }
  }

  /**
   * Fetch major market indices (e.g., NIFTY 50, SENSEX) from FastAPI backend
   * FastAPI Endpoint: GET /api/v1/stocks/indices
   */
  public async getMarketIndices(): Promise<MarketIndex[]> {
    try {
      return await apiService.get<MarketIndex[]>('/stocks/indices');
    } catch (e) {
      console.error('[StockService] Error fetching market indices:', e);
      throw e;
    }
  }
}

export const stockService = new StockService();
export default stockService;


/**
 * @file services/stockService.ts
 * Real Stock & Market Data API Service connected to FastAPI Python Backend.
 */

import apiService from './apiService';
import { StockDetails, MarketIndex, StockSearchResult } from '../types';
import { formatMarketCap } from '../utils/formatters';

export class StockService {
  /**
   * Fetch individual stock details by symbol from FastAPI backend
   * FastAPI Endpoint: GET /api/v1/stocks/{symbol}
   */
  public async getStockDetails(symbol: string): Promise<StockDetails> {
    const rawSymbol = symbol.trim().toUpperCase();
    if (!rawSymbol) {
      throw new Error('Stock symbol cannot be empty.');
    }

    try {
      const data = await apiService.get<any>(`/stocks/${encodeURIComponent(rawSymbol)}`);

      if (!data || typeof data !== 'object') {
        throw new Error(`Invalid market data received for '${rawSymbol}'.`);
      }

      const resolvedSymbol = data.symbol || rawSymbol;
      const price = typeof data.price === 'number' ? data.price : Number(data.price || 0);

      const rawCap =
        typeof data.rawMarketCap === 'number'
          ? data.rawMarketCap
          : typeof data.marketCap === 'number'
          ? data.marketCap
          : typeof data.market_cap === 'number'
          ? data.market_cap
          : undefined;

      return {
        symbol: resolvedSymbol,
        name: data.name || resolvedSymbol,
        price: price,
        change: typeof data.change === 'number' ? data.change : Number(data.change || 0),
        changePercent: typeof data.changePercent === 'number' ? data.changePercent : Number(data.changePercent || 0),
        volume: data.volume || '—',
        marketCap: formatMarketCap(
          data.rawMarketCap ?? data.marketCap ?? data.market_cap,
          data.currency || 'INR'
        ),
        rawMarketCap: rawCap,
        sector: data.sector || 'General',
        currency: data.currency || 'INR',
        aiSignal: data.aiSignal || undefined,
        aiConfidence: data.aiConfidence || undefined,
        description: data.description || `${data.name || resolvedSymbol} stock traded on ${data.exchange || 'NSE'}.`,
        peRatio: typeof data.peRatio === 'number' ? data.peRatio : 0,
        pbRatio: typeof data.pbRatio === 'number' ? data.pbRatio : 0,
        dividendYield: typeof data.dividendYield === 'number' ? data.dividendYield : 0,
        high52Week: typeof data.high52Week === 'number' ? data.high52Week : price,
        low52Week: typeof data.low52Week === 'number' ? data.low52Week : price,
        beta: typeof data.beta === 'number' ? data.beta : 1.0,
        historicalPrices: Array.isArray(data.historicalPrices) ? data.historicalPrices : [],
      };
    } catch (e: any) {
      console.error(`[StockService] Error fetching stock details for '${rawSymbol}':`, e);
      throw new Error(e.message || `Unable to resolve market data for '${rawSymbol}'.`);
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
  public async searchStocks(query: string): Promise<StockSearchResult[]> {
    const trimmed = query.trim();
    if (!trimmed) return [];
    try {
      const results = await apiService.get<StockSearchResult[]>(`/stocks/search?q=${encodeURIComponent(trimmed)}`);
      return Array.isArray(results) ? results : [];
    } catch (e) {
      console.error(`[StockService] Error searching stock query '${trimmed}':`, e);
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


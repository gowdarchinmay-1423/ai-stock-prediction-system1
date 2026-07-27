/**
 * @file services/portfolioService.ts
 * Portfolio Allocation API Service (Placeholder architecture for Markowitz Optimization in future phase).
 */

import apiService from './apiService';
import { PortfolioSummary, PortfolioPosition, AssetAllocation } from '../types';
import { MOCK_PORTFOLIO_SUMMARY } from '../constants/mockData';

export class PortfolioService {
  /**
   * Fetch Portfolio Summary
   * FastAPI Endpoint: GET /api/v1/portfolio/summary
   */
  public async getSummary(): Promise<PortfolioSummary> {
    try {
      return await apiService.get<PortfolioSummary>('/portfolio/summary');
    } catch (e) {
      return MOCK_PORTFOLIO_SUMMARY;
    }
  }

  /**
   * Fetch Current Holdings/Positions
   * FastAPI Endpoint: GET /api/v1/portfolio/positions
   */
  public async getPositions(): Promise<PortfolioPosition[]> {
    try {
      return await apiService.get<PortfolioPosition[]>('/portfolio/positions');
    } catch (e) {
      return [];
    }
  }

  /**
   * Fetch Optimized Allocation computed via Markowitz Efficient Frontier
   * FastAPI Endpoint: POST /api/v1/portfolio/optimize
   */
  public async getOptimizedAllocation(riskPreference: string): Promise<AssetAllocation[]> {
    try {
      return await apiService.post<AssetAllocation[]>('/portfolio/optimize', { riskPreference });
    } catch (e) {
      return [
        { category: 'US Large Cap Stocks', percentage: 45, value: 58050, color: '#2563EB' },
        { category: 'Growth Tech Equity', percentage: 25, value: 32250, color: '#38BDF8' },
        { category: 'International Equities', percentage: 15, value: 19350, color: '#818CF8' },
        { category: 'Fixed Income & Bonds', percentage: 10, value: 12900, color: '#0EA5E9' },
        { category: 'Cash & Equivalents', percentage: 5, value: 6450, color: '#94A3B8' },
      ];
    }
  }
}

export const portfolioService = new PortfolioService();
export default portfolioService;

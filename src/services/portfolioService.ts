/**
 * @file services/portfolioService.ts
 * Real Portfolio Asset Allocation & Markowitz Optimization API Service.
 */

import apiService from './apiService';
import {
  PortfolioOptimizeRequest,
  RealPortfolioOptimizationResponse,
} from '../types';

export class PortfolioService {
  /**
   * Real Markowitz Portfolio Optimization
   * FastAPI Endpoint: POST /api/v1/portfolio/optimize
   */
  public async optimizePortfolio(
    request: PortfolioOptimizeRequest
  ): Promise<RealPortfolioOptimizationResponse> {
    return await apiService.post<RealPortfolioOptimizationResponse>(
      '/portfolio/optimize',
      request
    );
  }
}

export const portfolioService = new PortfolioService();
export default portfolioService;

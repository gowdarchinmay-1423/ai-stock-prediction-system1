/**
 * @file services/riskService.ts
 * Risk Analysis API Service (Placeholder architecture for VaR & Stress Testing in future phase).
 */

import apiService from './apiService';
import { RiskMetric, StressTestResult } from '../types';
import { MOCK_RISK_METRICS } from '../constants/mockData';

export class RiskService {
  /**
   * Fetch Risk Metrics
   * FastAPI Endpoint: GET /api/v1/risk/metrics
   */
  public async getRiskMetrics(): Promise<RiskMetric[]> {
    try {
      return await apiService.get<RiskMetric[]>('/risk/metrics');
    } catch (e) {
      return MOCK_RISK_METRICS;
    }
  }

  /**
   * Run Portfolio Stress Testing Simulation
   * FastAPI Endpoint: POST /api/v1/risk/stress-test
   */
  public async runStressTest(): Promise<StressTestResult[]> {
    try {
      return await apiService.post<StressTestResult[]>('/risk/stress-test');
    } catch (e) {
      return [
        {
          scenarioName: 'Tech Market Correction (-20%)',
          marketImpactPercent: -20.0,
          portfolioImpactPercent: -14.2,
          estimatedDrawdown: 18318,
          description: 'Simulates high volatility in megacap technology sector.',
        },
        {
          scenarioName: 'Inflation Rate Spike (+150 bps)',
          marketImpactPercent: -12.5,
          portfolioImpactPercent: -8.1,
          estimatedDrawdown: 10449,
          description: 'Simulates monetary tightening and yield curve shift.',
        },
      ];
    }
  }
}

export const riskService = new RiskService();
export default riskService;

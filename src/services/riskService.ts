/**
 * @file services/riskService.ts
 * Real Quantitative Risk Analysis API Service.
 */

import apiService from './apiService';
import {
  RiskAnalyzeRequest,
  RealRiskAnalysisResponse,
} from '../types';

export class RiskService {
  /**
   * Run Real Quantitative Portfolio Risk Analysis
   * FastAPI Endpoint: POST /api/v1/risk/analyze
   */
  public async analyzeRisk(
    request: RiskAnalyzeRequest
  ): Promise<RealRiskAnalysisResponse> {
    return await apiService.post<RealRiskAnalysisResponse>(
      '/risk/analyze',
      request
    );
  }
}

export const riskService = new RiskService();
export default riskService;

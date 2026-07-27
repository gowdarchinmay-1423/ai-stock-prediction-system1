/**
 * @file services/db/portfolioRepository.ts
 * Repository pattern implementation for Portfolio Positions and Portfolio Summary CRUD operations in Supabase.
 */

import supabase from '../../config/supabase';
import databaseService from './databaseService';
import { DbPortfolioPosition, DbPortfolioSummary, PortfolioPosition, PortfolioSummary } from '../../types';
import { MOCK_PORTFOLIO_SUMMARY } from '../../constants/mockData';

export class PortfolioRepository {
  /**
   * Fetch Portfolio Summary for a user
   */
  public async getSummary(userId?: string): Promise<PortfolioSummary> {
    if (!databaseService.isConfigured() || !supabase || !userId) {
      return MOCK_PORTFOLIO_SUMMARY;
    }

    const { data, error } = await databaseService.executeQuery<DbPortfolioSummary>(async () => {
      const res = await supabase!
        .from('portfolio_summary')
        .select('*')
        .eq('user_id', userId)
        .single();
      return res;
    });

    if (error || !data) {
      return MOCK_PORTFOLIO_SUMMARY;
    }

    return {
      totalValue: Number(data.total_value),
      totalGain: Number(data.total_gain),
      totalGainPercent: Number(data.total_gain_percent),
      dailyChange: Number(data.daily_change),
      dailyChangePercent: Number(data.daily_change_percent),
      aiPredictedAnnualReturn: Number(data.ai_predicted_annual_return),
      riskScore: Number(data.risk_score),
    };
  }

  /**
   * Fetch Portfolio Positions for a user
   */
  public async getPositions(userId?: string): Promise<PortfolioPosition[]> {
    if (!databaseService.isConfigured() || !supabase || !userId) {
      return [];
    }

    const { data, error } = await databaseService.executeQuery<DbPortfolioPosition[]>(async () => {
      const res = await supabase!
        .from('portfolio_positions')
        .select('*')
        .eq('user_id', userId)
        .order('allocation_percent', { ascending: false });
      return res;
    });

    if (error || !data) {
      return [];
    }

    return data.map((pos) => {
      const totalValue = Number(pos.shares) * Number(pos.current_price);
      const totalGain = (Number(pos.current_price) - Number(pos.avg_cost_price)) * Number(pos.shares);
      const gainPercent = Number(pos.avg_cost_price) > 0 ? (totalGain / (Number(pos.avg_cost_price) * Number(pos.shares))) * 100 : 0;

      return {
        id: pos.id,
        symbol: pos.symbol,
        companyName: pos.company_name,
        shares: Number(pos.shares),
        avgCostPrice: Number(pos.avg_cost_price),
        currentPrice: Number(pos.current_price),
        totalValue,
        totalGain,
        gainPercent,
        allocationPercent: Number(pos.allocation_percent),
        targetAllocationPercent: pos.target_allocation_percent ? Number(pos.target_allocation_percent) : Number(pos.allocation_percent),
      };
    });
  }

  /**
   * Add or update a portfolio position
   */
  public async upsertPosition(userId: string, position: Omit<DbPortfolioPosition, 'id' | 'created_at' | 'updated_at'>): Promise<boolean> {
    if (!databaseService.isConfigured() || !supabase) {
      return true;
    }

    const { error } = await databaseService.executeQuery(async () => {
      const res = await supabase!
        .from('portfolio_positions')
        .upsert(
          {
            ...position,
            user_id: userId,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id,symbol' }
        );
      return res;
    });

    return error === null;
  }

  /**
   * Delete a position by ID
   */
  public async deletePosition(userId: string, positionId: string): Promise<boolean> {
    if (!databaseService.isConfigured() || !supabase) {
      return true;
    }

    const { error } = await databaseService.executeQuery(async () => {
      const res = await supabase!
        .from('portfolio_positions')
        .delete()
        .eq('id', positionId)
        .eq('user_id', userId);
      return res;
    });

    return error === null;
  }
}

export const portfolioRepository = new PortfolioRepository();
export default portfolioRepository;

/**
 * @file services/db/watchlistRepository.ts
 * Repository pattern implementation for Watchlist CRUD operations in Supabase.
 */

import supabase from '../../config/supabase';
import databaseService from './databaseService';
import { DbWatchlist, StockItem } from '../../types';

export class WatchlistRepository {
  /**
   * Map DbWatchlist row to StockItem domain model
   */
  private mapDbToStockItem(row: DbWatchlist): StockItem {
    return {
      symbol: row.symbol,
      name: row.name,
      price: Number(row.price),
      change: Number(row.change),
      changePercent: Number(row.change_percent),
      volume: row.volume || '—',
      marketCap: row.market_cap || (row as any).marketCap || '—',
      sector: row.sector || 'General',
      aiSignal: row.ai_signal as ('BUY' | 'SELL' | 'HOLD' | undefined),
      aiConfidence: row.ai_confidence ? Number(row.ai_confidence) : undefined,
    };
  }

  /**
   * Fetch Watchlist items for a user
   */
  public async getWatchlist(userId?: string): Promise<StockItem[]> {
    if (!databaseService.isConfigured() || !supabase) {
      throw new Error('Database is not configured.');
    }
    if (!userId) {
      return [];
    }

    const { data, error } = await databaseService.executeQuery<DbWatchlist[]>(async () => {
      const res = await supabase!
        .from('watchlist')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
      return res;
    });

    if (error) {
      console.error('[Watchlist Repository] Error fetching watchlist:', error);
      throw new Error(error);
    }

    if (!data) {
      return [];
    }

    return data.map((item) => this.mapDbToStockItem(item));
  }

  /**
   * Add a stock item to watchlist
   */
  public async addToWatchlist(userId: string, stock: StockItem): Promise<boolean> {
    if (!databaseService.isConfigured() || !supabase) {
      throw new Error('Database is not configured.');
    }
    if (!userId) {
      throw new Error('User ID is required to add stock to watchlist.');
    }

    const payload: Record<string, any> = {
      user_id: userId,
      symbol: stock.symbol.toUpperCase(),
      name: stock.name,
      price: stock.price,
      change: stock.change,
      change_percent: stock.changePercent,
      sector: stock.sector || null,
      ai_signal: stock.aiSignal || null,
      ai_confidence: stock.aiConfidence || null,
    };

    if (stock.marketCap && stock.marketCap !== '—') {
      payload.market_cap = stock.marketCap;
    }

    const { error } = await databaseService.executeQuery(async () => {
      const res = await supabase!
        .from('watchlist')
        .upsert(payload, { onConflict: 'user_id,symbol' });
      return res;
    });

    if (error) {
      // If error is due to missing market_cap column in schema, retry without market_cap
      if (payload.market_cap && typeof error === 'string' && error.includes('market_cap')) {
        delete payload.market_cap;
        const retryRes = await databaseService.executeQuery(async () => {
          return await supabase!
            .from('watchlist')
            .upsert(payload, { onConflict: 'user_id,symbol' });
        });
        if (retryRes.error) {
          console.error('[Watchlist Repository] Error adding stock:', retryRes.error);
          throw new Error(retryRes.error);
        }
        return true;
      }
      console.error('[Watchlist Repository] Error adding stock:', error);
      throw new Error(error);
    }

    return true;
  }

  /**
   * Update a stock item in watchlist (e.g., market_cap, price)
   */
  public async updateWatchlistItem(userId: string, stock: StockItem): Promise<boolean> {
    if (!databaseService.isConfigured() || !supabase) {
      return false;
    }
    if (!userId) {
      return false;
    }

    const payload: Record<string, any> = {
      price: stock.price,
      change: stock.change,
      change_percent: stock.changePercent,
    };

    if (stock.marketCap && stock.marketCap !== '—') {
      payload.market_cap = stock.marketCap;
    }

    const { error } = await databaseService.executeQuery(async () => {
      const res = await supabase!
        .from('watchlist')
        .update(payload)
        .eq('user_id', userId)
        .eq('symbol', stock.symbol.toUpperCase());
      return res;
    });

    if (error) {
      console.warn('[Watchlist Repository] Error updating stock:', error);
      return false;
    }

    return true;
  }

  /**
   * Remove a stock from watchlist by symbol
   */
  public async removeFromWatchlist(userId: string, symbol: string): Promise<boolean> {
    if (!databaseService.isConfigured() || !supabase) {
      throw new Error('Database is not configured.');
    }
    if (!userId) {
      throw new Error('User ID is required to remove stock from watchlist.');
    }

    const { error } = await databaseService.executeQuery(async () => {
      const res = await supabase!
        .from('watchlist')
        .delete()
        .eq('user_id', userId)
        .eq('symbol', symbol.toUpperCase());
      return res;
    });

    if (error) {
      console.error('[Watchlist Repository] Error removing stock:', error);
      throw new Error(error);
    }

    return true;
  }
}

export const watchlistRepository = new WatchlistRepository();
export default watchlistRepository;


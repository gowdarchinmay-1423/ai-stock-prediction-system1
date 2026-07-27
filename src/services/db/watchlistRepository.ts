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
      volume: '—',
      marketCap: '—',
      sector: row.sector || 'General',
      aiSignal: (row.ai_signal as 'BUY' | 'SELL' | 'HOLD') || 'HOLD',
      aiConfidence: row.ai_confidence ? Number(row.ai_confidence) : 80,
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

    const payload = {
      user_id: userId,
      symbol: stock.symbol.toUpperCase(),
      name: stock.name,
      price: stock.price,
      change: stock.change,
      change_percent: stock.changePercent,
      sector: stock.sector || null,
      ai_signal: stock.aiSignal || 'HOLD',
      ai_confidence: stock.aiConfidence || 80,
    };

    const { error } = await databaseService.executeQuery(async () => {
      const res = await supabase!
        .from('watchlist')
        .upsert(payload, { onConflict: 'user_id,symbol' });
      return res;
    });

    if (error) {
      console.error('[Watchlist Repository] Error adding stock:', error);
      throw new Error(error);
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


/**
 * @file services/db/databaseService.ts
 * Reusable Database Layer for Supabase Data Operations.
 * Wraps Supabase client with connection status checks, error handling, and standard logging.
 */

import supabase from '../../config/supabase';
import env from '../../config/environment';

export class DatabaseService {
  /**
   * Check if Supabase client is actively configured with valid project credentials
   */
  public isConfigured(): boolean {
    return env.supabase.isConfigured && supabase !== null;
  }

  /**
   * Execute a Supabase query wrapper with error handling
   */
  public async executeQuery<T>(
    queryFn: () => Promise<{ data: T | null; error: any }>
  ): Promise<{ data: T | null; error: string | null }> {
    if (!this.isConfigured()) {
      return { data: null, error: 'Supabase credentials not configured' };
    }

    try {
      const { data, error } = await queryFn();
      if (error) {
        console.warn('Database query error:', error.message || error);
        return { data: null, error: error.message || 'Database query failed' };
      }
      return { data, error: null };
    } catch (err: any) {
      console.error('Database service unexpected error:', err);
      return { data: null, error: err?.message || 'Unexpected database error' };
    }
  }
}

export const databaseService = new DatabaseService();
export default databaseService;

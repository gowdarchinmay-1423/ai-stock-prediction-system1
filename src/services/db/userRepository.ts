/**
 * @file services/db/userRepository.ts
 * Repository pattern implementation for User Profiles CRUD operations in Supabase.
 */

import supabase from '../../config/supabase';
import databaseService from './databaseService';
import { DbProfile, UserProfile } from '../../types';

export class UserRepository {
  /**
   * Helper to map database row to domain UserProfile type
   */
  private mapDbToUserProfile(row: DbProfile): UserProfile {
    return {
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role || 'Academic Researcher',
      riskTolerance: row.risk_preference,
      riskPreference: row.risk_preference,
      investmentExperience: row.investment_experience,
      avatarUrl: row.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
      joinedDate: row.joined_date || 'August 2025',
      createdDate: row.created_at,
    };
  }

  /**
   * Fetch User Profile by User ID from Supabase `profiles` table
   */
  public async getProfile(userId: string): Promise<UserProfile | null> {
    if (!databaseService.isConfigured() || !supabase) {
      return null;
    }

    const { data, error } = await databaseService.executeQuery<DbProfile>(async () => {
      const res = await supabase!
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();
      return res;
    });

    if (error || !data) {
      return null;
    }

    return this.mapDbToUserProfile(data);
  }

  /**
   * Update existing profile fields using UPDATE query on public.profiles
   */
  public async updateProfile(userId: string, updates: Partial<DbProfile>): Promise<UserProfile | null> {
    if (!databaseService.isConfigured() || !supabase) {
      return null;
    }

    const { data, error } = await databaseService.executeQuery<DbProfile>(async () => {
      const res = await supabase!
        .from('profiles')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', userId)
        .select()
        .single();
      return res;
    });

    if (error || !data) {
      return null;
    }

    return this.mapDbToUserProfile(data);
  }
}

export const userRepository = new UserRepository();
export default userRepository;

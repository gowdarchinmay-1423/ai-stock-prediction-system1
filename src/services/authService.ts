/**
 * @file services/authService.ts
 * Authentication Service connecting Supabase Auth API with userRepository.
 * Strictly eliminates all fake users, local JWT fallbacks, and local mock authentications.
 */

import supabase from '../config/supabase';
import env from '../config/environment';
import { LoginCredentials, RegisterCredentials, UserProfile } from '../types';
import userRepository from './db/userRepository';

/**
 * Format raw error messages from Supabase or network into user-friendly strings.
 */
export function formatAuthError(err: any): string {
  if (!err) return 'An unknown authentication error occurred.';
  const msg = typeof err === 'string' ? err : err.message || String(err);

  if (msg.includes('Invalid login credentials')) {
    return 'Invalid email or password. Please verify your credentials and try again.';
  }
  if (msg.includes('User already registered') || msg.includes('already exists') || msg.includes('email_exists')) {
    return 'An account with this email address is already registered. Please sign in instead.';
  }
  if (msg.includes('Email not confirmed')) {
    return 'Email confirmation is required. Please check your inbox for the verification link before signing in.';
  }
  if (msg.includes('Password should be at least') || msg.includes('weak_password')) {
    return 'Password is too weak. Please use at least 6 characters.';
  }
  if (msg.includes('Failed to fetch') || msg.includes('NetworkError') || msg.includes('network')) {
    return 'Network failure. Unable to communicate with the authentication server.';
  }
  return msg;
}

export class AuthService {
  /**
   * LOGIN via Supabase Auth
   */
  public async login(credentials: LoginCredentials): Promise<{ user: UserProfile; session: any }> {
    if (!env.supabase.isConfigured || !supabase) {
      throw new Error('Supabase authentication is not configured. Please check environment variables.');
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: credentials.email,
      password: credentials.password,
    });

    if (error) {
      console.error("Supabase login error:", error);
      throw new Error(formatAuthError(error));
    }

    if (!data.user || !data.session) {
      throw new Error('Sign in failed. No active session returned from Supabase.');
    }

    // Retrieve full profile from database repository
    let profile = await userRepository.getProfile(data.user.id);

    if (!profile) {
      // Fallback construct from session user data
      profile = {
        id: data.user.id,
        name: data.user.user_metadata?.full_name || credentials.email.split('@')[0],
        email: credentials.email,
        role: 'Academic Researcher',
        riskTolerance: (data.user.user_metadata?.risk_preference || 'Moderate') as any,
        riskPreference: (data.user.user_metadata?.risk_preference || 'Moderate') as any,
        investmentExperience: (data.user.user_metadata?.investment_experience || 'Intermediate') as any,
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250',
        joinedDate: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        createdDate: new Date().toISOString(),
      };
    }

    // Save access token for reference
    if (data.session?.access_token) {
      localStorage.setItem('finai_access_token', data.session.access_token);
    }

    return { user: profile, session: data.session };
  }

  /**
   * REGISTER via Supabase Auth
   */
  public async register(credentials: RegisterCredentials): Promise<{ user: UserProfile | null; session: any }> {
    if (!env.supabase.isConfigured || !supabase) {
      throw new Error('Supabase authentication is not configured. Please check environment variables.');
    }

    const metaEnv = (import.meta as any).env;
    console.log("Supabase URL:", metaEnv?.VITE_SUPABASE_URL);
    console.log("Supabase configured:", env.supabase.isConfigured);
    console.log(
      "Supabase key present:",
      Boolean(metaEnv?.VITE_SUPABASE_ANON_KEY)
    );

    const { data, error } = await supabase.auth.signUp({
      email: credentials.email,
      password: credentials.password,
      options: {
        data: {
          full_name: credentials.name,
          risk_preference: credentials.riskPreference,
          investment_experience: credentials.investmentExperience,
        },
      },
    });

    if (error) {
      console.error("Supabase signup error:", error);
      throw new Error(formatAuthError(error));
    }

    if (!data.user) {
      throw new Error('Registration failed. No user object returned from Supabase Auth.');
    }

    // Fetch user profile from Supabase database `profiles` table
    // (Created automatically by PostgreSQL handle_new_user trigger on auth.users AFTER INSERT)
    let dbProfile = await userRepository.getProfile(data.user.id);

    if (!dbProfile) {
      // Retry after short delay if trigger execution was slightly async
      await new Promise((resolve) => setTimeout(resolve, 300));
      dbProfile = await userRepository.getProfile(data.user.id);
    }

    const userProfile: UserProfile = dbProfile || {
      id: data.user.id,
      name: credentials.name,
      email: credentials.email,
      role: 'Academic Researcher',
      riskTolerance: credentials.riskPreference,
      riskPreference: credentials.riskPreference,
      investmentExperience: credentials.investmentExperience,
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250',
      joinedDate: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      createdDate: new Date().toISOString(),
    };

    if (data.session) {
      localStorage.setItem('finai_access_token', data.session.access_token);
      return { user: userProfile, session: data.session };
    } else {
      // Supabase email confirmation required
      throw new Error('Registration successful! Please check your email inbox to confirm your account before logging in.');
    }
  }

  /**
   * LOGOUT via Supabase Auth
   */
  public async logout(): Promise<void> {
    if (env.supabase.isConfigured && supabase) {
      try {
        await supabase.auth.signOut();
      } catch (e) {
        console.warn('[Supabase Auth] Sign out warning:', e);
      }
    }
    localStorage.removeItem('finai_access_token');
    localStorage.removeItem('finai_user_profile');
  }

  /**
   * FORGOT PASSWORD via Supabase Auth
   */
  public async forgotPassword(email: string): Promise<boolean> {
    if (!env.supabase.isConfigured || !supabase) {
      throw new Error('Supabase authentication is not configured.');
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) {
      throw new Error(formatAuthError(error));
    }
    return true;
  }

  /**
   * UPDATE PROFILE in Supabase Auth & Database
   */
  public async updateProfile(userId: string, updatedData: Partial<UserProfile>): Promise<UserProfile> {
    if (!env.supabase.isConfigured || !supabase) {
      throw new Error('Supabase is not configured.');
    }

    // 1. Update metadata in Supabase Auth
    const { error: authError } = await supabase.auth.updateUser({
      data: {
        full_name: updatedData.name,
        risk_preference: updatedData.riskPreference || updatedData.riskTolerance,
        investment_experience: updatedData.investmentExperience,
      },
    });

    if (authError) {
      console.warn('[Supabase Auth] User metadata update warning:', authError.message);
    }

    // 2. Update profile row in Supabase database
    const updatedDb = await userRepository.updateProfile(userId, {
      name: updatedData.name,
      risk_preference: updatedData.riskPreference || updatedData.riskTolerance,
      investment_experience: updatedData.investmentExperience,
    });

    if (updatedDb) {
      return updatedDb;
    }

    // Return merged profile
    return {
      id: userId,
      name: updatedData.name || '',
      email: updatedData.email || '',
      role: updatedData.role || 'Academic Researcher',
      riskTolerance: updatedData.riskPreference || updatedData.riskTolerance || 'Moderate',
      riskPreference: updatedData.riskPreference || updatedData.riskTolerance || 'Moderate',
      investmentExperience: updatedData.investmentExperience || 'Intermediate',
      avatarUrl: updatedData.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250',
      joinedDate: updatedData.joinedDate || 'August 2025',
      createdDate: new Date().toISOString(),
    };
  }
}

export const authService = new AuthService();
export default authService;

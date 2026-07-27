/**
 * @file contexts/AuthContext.tsx
 * React Auth Context providing Login, Registration, Logout, Password Recovery,
 * User Session state management, loading/error states, and Supabase / Local storage synchronization.
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { UserProfile, LoginCredentials, RegisterCredentials } from '../types';
import authService from '../services/authService';
import userRepository from '../services/db/userRepository';
import supabase from '../config/supabase';
import env from '../config/environment';

interface AuthContextType {
  user: UserProfile | null;
  session: any | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (credentials: RegisterCredentials) => Promise<void>;
  logout: () => Promise<void>;
  forgotPassword: (email: string) => Promise<boolean>;
  updateProfile: (data: Partial<UserProfile>) => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [session, setSession] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Initialize Auth session on component mount
  useEffect(() => {
    let mounted = true;

    const initAuth = async () => {
      setIsLoading(true);
      setError(null);
      try {
        if (env.supabase.isConfigured && supabase) {
          const { data, error: sessionError } = await supabase.auth.getSession();
          if (sessionError) {
            console.warn('[Supabase Auth] Session retrieval warning:', sessionError.message);
          }

          if (data?.session?.user) {
            if (mounted) setSession(data.session);
            // Fetch profile from database repository
            let dbProfile = await userRepository.getProfile(data.session.user.id);
            if (!dbProfile) {
              dbProfile = {
                id: data.session.user.id,
                name: data.session.user.user_metadata?.full_name || data.session.user.email?.split('@')[0] || 'User',
                email: data.session.user.email || '',
                role: 'Academic Researcher',
                riskTolerance: data.session.user.user_metadata?.risk_preference || 'Moderate',
                riskPreference: data.session.user.user_metadata?.risk_preference || 'Moderate',
                investmentExperience: data.session.user.user_metadata?.investment_experience || 'Intermediate',
                avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
                joinedDate: 'August 2025',
                createdDate: new Date().toISOString(),
              };
            }
            if (mounted) setUser(dbProfile);
          } else {
            if (mounted) {
              setSession(null);
              setUser(null);
            }
          }
        } else {
          if (mounted) {
            setSession(null);
            setUser(null);
          }
        }
      } catch (err: any) {
        console.warn('Auth Initialization warning:', err);
        if (mounted) setError(err?.message || 'Failed to initialize auth session');
      } finally {
        if (mounted) setIsLoading(false);
      }
    };

    initAuth();

    // Subscribe to Supabase Auth state changes if available
    let authListener: any = null;
    if (env.supabase.isConfigured && supabase) {
      const { data } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
        if (!mounted) return;
        setSession(newSession);

        if (newSession?.user) {
          let dbProfile = await userRepository.getProfile(newSession.user.id);
          if (!dbProfile) {
            dbProfile = {
              id: newSession.user.id,
              name: newSession.user.user_metadata?.full_name || newSession.user.email?.split('@')[0] || 'User',
              email: newSession.user.email || '',
              role: 'Academic Researcher',
              riskTolerance: newSession.user.user_metadata?.risk_preference || 'Moderate',
              riskPreference: newSession.user.user_metadata?.risk_preference || 'Moderate',
              investmentExperience: newSession.user.user_metadata?.investment_experience || 'Intermediate',
              avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
              joinedDate: 'August 2025',
              createdDate: new Date().toISOString(),
            };
          }
          if (mounted) setUser(dbProfile);
        } else {
          if (mounted) setUser(null);
        }
        setIsLoading(false);
      });
      authListener = data.subscription;
    }

    return () => {
      mounted = false;
      if (authListener) {
        authListener.unsubscribe();
      }
    };
  }, []);

  const login = async (credentials: LoginCredentials) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await authService.login(credentials);
      setUser(result.user);
      setSession(result.session);
    } catch (err: any) {
      const msg = err.message || 'Login failed. Please check your credentials.';
      setError(msg);
      throw new Error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (credentials: RegisterCredentials) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await authService.register(credentials);
      setUser(result.user);
      setSession(result.session);
    } catch (err: any) {
      const msg = err.message || 'Registration failed. Please try again.';
      setError(msg);
      throw new Error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    setError(null);
    try {
      await authService.logout();
      setUser(null);
      setSession(null);
    } catch (err: any) {
      console.warn('Logout warning:', err);
      setError(err?.message || 'Logout error');
    } finally {
      setIsLoading(false);
    }
  };

  const forgotPassword = async (email: string): Promise<boolean> => {
    setError(null);
    try {
      return await authService.forgotPassword(email);
    } catch (err: any) {
      setError(err.message || 'Failed to send reset link.');
      return false;
    }
  };

  const updateProfile = async (data: Partial<UserProfile>) => {
    if (!user?.id) throw new Error('No authenticated user session found.');
    setError(null);
    try {
      const updated = await authService.updateProfile(user.id, data);
      setUser(updated);
    } catch (err: any) {
      setError(err.message || 'Failed to update profile.');
      throw err;
    }
  };

  const clearError = () => setError(null);

  const value = {
    user,
    session,
    isAuthenticated: Boolean(user || session),
    isLoading,
    error,
    login,
    register,
    logout,
    forgotPassword,
    updateProfile,
    clearError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;

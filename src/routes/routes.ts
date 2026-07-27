/**
 * @file routes/routes.ts
 * Central Route Constants and Route Configuration.
 */

import { PageRoute } from '../types';

export interface RouteConfig {
  path: string;
  name: string;
  route: PageRoute;
  isProtected: boolean;
}

export const ROUTES: Record<string, RouteConfig> = {
  LANDING: { path: '/', name: 'Landing', route: 'landing', isProtected: false },
  LOGIN: { path: '/login', name: 'Sign In', route: 'login', isProtected: false },
  REGISTER: { path: '/register', name: 'Register', route: 'register', isProtected: false },
  DASHBOARD: { path: '/dashboard', name: 'Dashboard', route: 'dashboard', isProtected: true },
  STOCK_DETAILS: { path: '/stock-details', name: 'Stock Details', route: 'stock-details', isProtected: true },
  PORTFOLIO: { path: '/portfolio', name: 'Portfolio', route: 'portfolio', isProtected: true },
  PREDICTION: { path: '/prediction', name: 'AI Prediction', route: 'prediction', isProtected: true },
  RISK_ANALYSIS: { path: '/risk-analysis', name: 'Risk Analysis', route: 'risk-analysis', isProtected: true },
  WATCHLIST: { path: '/watchlist', name: 'Watchlist', route: 'watchlist', isProtected: true },
  PROFILE: { path: '/profile', name: 'User Profile', route: 'profile', isProtected: true },
  NOT_FOUND: { path: '/404', name: 'Page Not Found', route: '404', isProtected: false },
};

export const PROTECTED_ROUTES: PageRoute[] = [
  'dashboard',
  'stock-details',
  'portfolio',
  'prediction',
  'risk-analysis',
  'watchlist',
  'profile',
];

export const PUBLIC_ROUTES: PageRoute[] = [
  'landing',
  'login',
  'register',
  '404',
];

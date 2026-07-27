/**
 * @file routes/AppRoutes.tsx
 * Centralized Application Route Renderer with Route Guards and Page Routing logic.
 */

import React from 'react';
import { PageRoute } from '../types';
import { PROTECTED_ROUTES } from './routes';
import { ProtectedRoute } from './ProtectedRoute';
import { PublicRoute } from './PublicRoute';

import { LandingPage } from '../pages/LandingPage';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { DashboardPage } from '../pages/DashboardPage';
import { StockDetailsPage } from '../pages/StockDetailsPage';
import { PortfolioPage } from '../pages/PortfolioPage';
import { PredictionPage } from '../pages/PredictionPage';
import { RiskAnalysisPage } from '../pages/RiskAnalysisPage';
import { WatchlistPage } from '../pages/WatchlistPage';
import { ProfilePage } from '../pages/ProfilePage';
import { NotFoundPage } from '../pages/NotFoundPage';

interface AppRoutesProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
}

export const AppRoutes: React.FC<AppRoutesProps> = ({ currentRoute, onNavigate }) => {
  const isProtected = PROTECTED_ROUTES.includes(currentRoute);

  const renderComponent = () => {
    switch (currentRoute) {
      case 'landing':
        return <LandingPage onNavigate={onNavigate} />;
      case 'login':
        return <LoginPage onNavigate={onNavigate} />;
      case 'register':
        return <RegisterPage onNavigate={onNavigate} />;
      case 'dashboard':
        return <DashboardPage onNavigate={onNavigate} />;
      case 'stock-details':
        return <StockDetailsPage onNavigate={onNavigate} />;
      case 'portfolio':
        return <PortfolioPage onNavigate={onNavigate} />;
      case 'prediction':
        return <PredictionPage onNavigate={onNavigate} />;
      case 'risk-analysis':
        return <RiskAnalysisPage onNavigate={onNavigate} />;
      case 'watchlist':
        return <WatchlistPage onNavigate={onNavigate} />;
      case 'profile':
        return <ProfilePage onNavigate={onNavigate} />;
      case '404':
        return <NotFoundPage onNavigate={onNavigate} />;
      default:
        return <NotFoundPage onNavigate={onNavigate} />;
    }
  };

  if (isProtected) {
    return <ProtectedRoute onNavigate={onNavigate}>{renderComponent()}</ProtectedRoute>;
  }

  return <PublicRoute>{renderComponent()}</PublicRoute>;
};

export default AppRoutes;

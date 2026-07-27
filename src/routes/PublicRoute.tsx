/**
 * @file routes/PublicRoute.tsx
 * Route Guard Component for Public pages (Login, Register, Landing).
 */

import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { LoadingComponent } from '../components/common/LoadingComponent';

interface PublicRouteProps {
  children: React.ReactNode;
}

export const PublicRoute: React.FC<PublicRouteProps> = ({ children }) => {
  const { isLoading } = useAuth();

  if (isLoading) {
    return <LoadingComponent fullScreen message="Loading FinAI Portal..." />;
  }

  return <>{children}</>;
};

export default PublicRoute;

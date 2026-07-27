/**
 * @file routes/ProtectedRoute.tsx
 * Route Guard Component ensuring user is authenticated before rendering protected views.
 */

import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { PageRoute } from '../types';
import { LoadingComponent } from '../components/common/LoadingComponent';
import { Lock, ArrowRight } from 'lucide-react';
import { Button } from '../components/ui/Button';

interface ProtectedRouteProps {
  children: React.ReactNode;
  onNavigate: (route: PageRoute) => void;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, onNavigate }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingComponent fullScreen message="Verifying Academic Auth Session..." />;
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white p-8 rounded-3xl border border-slate-200 shadow-xl text-center space-y-4">
          <div className="w-14 h-14 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7" />
          </div>
          <h3 className="text-xl font-extrabold text-slate-900">Protected Route Access</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Please sign in with your account or project credentials to access dashboard analytics and model features.
          </p>
          <div className="pt-2">
            <Button
              variant="primary"
              size="lg"
              className="w-full"
              onClick={() => onNavigate('login')}
              icon={<ArrowRight className="w-4 h-4" />}
            >
              Go to Sign In
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default ProtectedRoute;

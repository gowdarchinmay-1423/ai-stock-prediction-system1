/**
 * @file App.tsx
 * Production Application Root wrapped with AuthProvider and Scalable AppRoutes.
 */

import React, { useState, useEffect } from 'react';
import { PageRoute } from './types';
import { AuthProvider } from './contexts/AuthContext';
import { AppRoutes } from './routes/AppRoutes';

export default function App() {
  const getRouteFromHash = (): PageRoute => {
    const hash = window.location.hash.replace('#', '').trim();
    const validRoutes: PageRoute[] = [
      'landing',
      'login',
      'register',
      'dashboard',
      'stock-details',
      'portfolio',
      'prediction',
      'risk-analysis',
      'watchlist',
      'profile',
      '404',
    ];
    if (validRoutes.includes(hash as PageRoute)) {
      return hash as PageRoute;
    }
    return 'landing';
  };

  const [currentRoute, setCurrentRoute] = useState<PageRoute>(getRouteFromHash());

  useEffect(() => {
    const handleHashChange = () => {
      setCurrentRoute(getRouteFromHash());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleNavigate = (route: PageRoute) => {
    setCurrentRoute(route);
    window.location.hash = route;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <AuthProvider>
      <div className="min-h-screen bg-[#F8FAFC] antialiased">
        <AppRoutes currentRoute={currentRoute} onNavigate={handleNavigate} />
      </div>
    </AuthProvider>
  );
}

/**
 * @file pages/DashboardPage.tsx
 * Real Main Dashboard Page integrated with Supabase Authentication, Portfolio Repository,
 * FastAPI Market Data, LSTM Predictions, and Real Watchlist Persistence.
 */

import React, { useState, useEffect } from 'react';
import { AppLayout } from '../components/layout/AppLayout';
import { PortfolioSummaryCards } from '../components/dashboard/PortfolioSummaryCards';
import { ChartsPlaceholder } from '../components/dashboard/ChartsPlaceholder';
import { MarketOverviewCards } from '../components/dashboard/MarketOverviewCards';
import { WatchlistWidget } from '../components/dashboard/WatchlistWidget';
import { AiRecommendationPlaceholder } from '../components/dashboard/AiRecommendationPlaceholder';
import { RecentActivity } from '../components/dashboard/RecentActivity';
import { useAuth } from '../contexts/AuthContext';
import portfolioRepository from '../services/db/portfolioRepository';
import watchlistRepository from '../services/db/watchlistRepository';
import predictionService from '../services/predictionService';
import { PageRoute, PortfolioSummary, StockItem, ActivityItem } from '../types';

interface DashboardPageProps {
  onNavigate: (route: PageRoute) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const { user } = useAuth();

  const [portfolioSummary, setPortfolioSummary] = useState<PortfolioSummary | null>(null);
  const [isSummaryLoading, setIsSummaryLoading] = useState<boolean>(true);
  const [watchlist, setWatchlist] = useState<StockItem[]>([]);
  const [activities, setActivities] = useState<ActivityItem[]>([]);

  useEffect(() => {
    let isMounted = true;

    const loadDashboardData = async () => {
      setIsSummaryLoading(true);

      // 1. Fetch Real Portfolio Summary from Supabase
      if (user?.id) {
        try {
          const summary = await portfolioRepository.getSummary(user.id);
          if (isMounted) {
            setPortfolioSummary(summary);
          }
        } catch (err) {
          console.error('[DashboardPage] Error loading portfolio summary:', err);
          if (isMounted) setPortfolioSummary(null);
        } finally {
          if (isMounted) setIsSummaryLoading(false);
        }

        // 2. Fetch User Watchlist & Derive Dynamic Real Activity Feed
        try {
          const items = await watchlistRepository.getWatchlist(user.id);
          if (isMounted) {
            setWatchlist(items);

            // Construct real dynamic activities from actual watchlist and prediction engine
            const dynamicActivities: ActivityItem[] = [];

            // Add real watchlist events
            items.slice(0, 3).forEach((item) => {
              const cleanSym = item.symbol.toUpperCase().replace(/\.(NS|BO)$/, '');
              dynamicActivities.push({
                id: `act-watch-${cleanSym}`,
                type: 'BUY',
                symbol: cleanSym,
                title: `Watchlist: ${cleanSym}`,
                description: `Actively monitoring ${item.name} with real-time NSE data`,
                timestamp: 'Active',
              });
            });

            // Check prediction engine status
            try {
              const health = await predictionService.getEngineHealth();
              if (health && health.status === 'online') {
                dynamicActivities.push({
                  id: 'act-engine-online',
                  type: 'PREDICTION_UPDATE',
                  title: 'LSTM ML Engine Online',
                  description: `Sequence prediction model operational (${health.saved_models_count || 0} models registered, 13 features)`,
                  timestamp: 'Live',
                });
              }
            } catch {
              // Engine health check fallback
            }

            setActivities(dynamicActivities);
          }
        } catch (err) {
          console.error('[DashboardPage] Error loading watchlist/activities:', err);
        }
      } else {
        if (isMounted) {
          setPortfolioSummary(null);
          setIsSummaryLoading(false);
          setWatchlist([]);
          setActivities([]);
        }
      }
    };

    loadDashboardData();

    return () => {
      isMounted = false;
    };
  }, [user?.id]);

  const topWatchlistSymbol = watchlist.length > 0
    ? watchlist[0].symbol.toUpperCase().replace(/\.(NS|BO)$/, '')
    : 'INFY';

  return (
    <AppLayout currentRoute="dashboard" onNavigate={onNavigate}>
      {/* 1. Portfolio Summary Cards (Real data from Supabase or Clean Empty State) */}
      <PortfolioSummaryCards
        summary={portfolioSummary}
        isLoading={isSummaryLoading}
        onNavigate={onNavigate}
      />

      {/* 2. Global Market Overview Cards (Real Indian Benchmark Indices via FastAPI) */}
      <MarketOverviewCards />

      {/* 3. AI Quantitative Stock Signals (Real LSTM Multi-Step Forecasts for INFY, RELIANCE, TCS, HDFCBANK) */}
      <AiRecommendationPlaceholder onNavigate={onNavigate} />

      {/* 4. Chart & Watchlist Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Historical vs. LSTM Prediction Trajectory Chart */}
        <div className="lg:col-span-2">
          <ChartsPlaceholder initialSymbol={topWatchlistSymbol} />
        </div>

        {/* Watchlist Widget (Real Supabase User Watchlist + Live LSTM Signals) */}
        <div className="lg:col-span-1">
          <WatchlistWidget onNavigate={onNavigate} />
        </div>
      </div>

      {/* 5. Recent System Activity Section (Real Dynamic Events or Empty State) */}
      <div className="w-full">
        <RecentActivity activities={activities} />
      </div>
    </AppLayout>
  );
};

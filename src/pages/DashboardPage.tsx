/**
 * @file pages/DashboardPage.tsx
 * Comprehensive Main Dashboard Page containing Portfolio Summary Cards, Charts, Market Overview, Watchlist, AI Recommendations, and Activity Logs.
 */

import React from 'react';
import { AppLayout } from '../components/layout/AppLayout';
import { PortfolioSummaryCards } from '../components/dashboard/PortfolioSummaryCards';
import { ChartsPlaceholder } from '../components/dashboard/ChartsPlaceholder';
import { MarketOverviewCards } from '../components/dashboard/MarketOverviewCards';
import { WatchlistWidget } from '../components/dashboard/WatchlistWidget';
import { AiRecommendationPlaceholder } from '../components/dashboard/AiRecommendationPlaceholder';
import { RecentActivity } from '../components/dashboard/RecentActivity';
import {
  MOCK_PORTFOLIO_SUMMARY,
  MOCK_MARKET_INDICES,
  MOCK_WATCHLIST,
  MOCK_RECENT_ACTIVITIES,
  MOCK_AI_RECOMMENDATIONS,
} from '../constants/mockData';
import { PageRoute } from '../types';

interface DashboardPageProps {
  onNavigate: (route: PageRoute) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  return (
    <AppLayout currentRoute="dashboard" onNavigate={onNavigate}>
      {/* 1. Portfolio Summary Cards (Total Value, Gains, AI Projected Return, Risk Score) */}
      <PortfolioSummaryCards summary={MOCK_PORTFOLIO_SUMMARY} />

      {/* 2. Global Market Overview Cards (S&P 500, NASDAQ, NIFTY 50, AI Tech Index) */}
      <MarketOverviewCards indices={MOCK_MARKET_INDICES} />

      {/* 3. AI Recommendation Banner Callout */}
      <AiRecommendationPlaceholder recommendations={MOCK_AI_RECOMMENDATIONS} />

      {/* 4. Chart & Watchlist / Activity Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Performance Chart (Spans 2 Columns on Large Screens) */}
        <div className="lg:col-span-2">
          <ChartsPlaceholder />
        </div>

        {/* Watchlist Widget */}
        <div className="lg:col-span-1">
          <WatchlistWidget watchlist={MOCK_WATCHLIST} onNavigate={onNavigate} />
        </div>
      </div>

      {/* 5. Recent System Activity Section */}
      <div className="w-full">
        <RecentActivity activities={MOCK_RECENT_ACTIVITIES} />
      </div>
    </AppLayout>
  );
};

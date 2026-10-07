/**
 * @file components/dashboard/RecentActivity.tsx
 * Real Recent Activity feed displaying genuine application events:
 * watchlist additions, model availability, and prediction evaluations.
 * Displays clean empty state when no activity exists without inventing fake trades.
 */

import React from 'react';
import { ActivityItem } from '../../types';
import { Sparkles, ArrowRightLeft, ShoppingCart, AlertCircle, Clock, Eye, Activity } from 'lucide-react';

interface Props {
  activities?: ActivityItem[];
}

export const RecentActivity: React.FC<Props> = ({ activities = [] }) => {
  const getActivityIcon = (type: ActivityItem['type'] | string) => {
    switch (type) {
      case 'PREDICTION_UPDATE':
        return <Sparkles className="w-4 h-4 text-blue-600" />;
      case 'REBALANCE':
        return <ArrowRightLeft className="w-4 h-4 text-sky-600" />;
      case 'BUY':
        return <Eye className="w-4 h-4 text-emerald-600" />;
      case 'SELL':
        return <AlertCircle className="w-4 h-4 text-rose-600" />;
      default:
        return <Activity className="w-4 h-4 text-slate-600" />;
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col h-full">
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
        <div>
          <h3 className="font-bold text-slate-900 text-base">Recent System Activity</h3>
          <p className="text-xs text-slate-500">Real-time watchlist events & AI model evaluations</p>
        </div>
        <Clock className="w-4 h-4 text-slate-400" />
      </div>

      {!activities || activities.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
          <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-2">
            <Clock className="w-5 h-5" />
          </div>
          <p className="text-xs font-semibold text-slate-700">No recent activity</p>
          <p className="text-[11px] text-slate-400 mt-1 max-w-[260px]">
            Activity events will appear here as you add stocks to your watchlist or evaluate AI model forecasts.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100 flex-1 overflow-y-auto max-h-[380px]">
          {activities.map((act) => (
            <div key={act.id} className="py-3 flex items-start gap-3 hover:bg-slate-50/80 p-2 rounded-xl transition-colors">
              <div className="p-2 rounded-xl bg-slate-100 shrink-0 mt-0.5">
                {getActivityIcon(act.type)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-900 text-xs truncate">{act.title}</span>
                  <span className="text-[10px] text-slate-400 shrink-0">{act.timestamp}</span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5 leading-snug line-clamp-2">{act.description}</p>
                {act.amount && (
                  <span className="inline-block mt-1 text-[10px] font-mono font-semibold text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded">
                    {act.amount}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

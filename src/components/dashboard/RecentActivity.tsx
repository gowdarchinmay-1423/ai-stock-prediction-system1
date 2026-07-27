/**
 * @file components/dashboard/RecentActivity.tsx
 * Recent activity feed showing portfolio transactions, AI prediction updates, and rebalance logs.
 */

import React from 'react';
import { ActivityItem } from '../../types';
import { Sparkles, ArrowRightLeft, ShoppingCart, AlertCircle, Clock } from 'lucide-react';

interface Props {
  activities: ActivityItem[];
}

export const RecentActivity: React.FC<Props> = ({ activities }) => {
  const getActivityIcon = (type: ActivityItem['type']) => {
    switch (type) {
      case 'PREDICTION_UPDATE':
        return <Sparkles className="w-4 h-4 text-blue-600" />;
      case 'REBALANCE':
        return <ArrowRightLeft className="w-4 h-4 text-sky-600" />;
      case 'BUY':
        return <ShoppingCart className="w-4 h-4 text-emerald-600" />;
      case 'SELL':
        return <AlertCircle className="w-4 h-4 text-rose-600" />;
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col h-full">
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
        <div>
          <h3 className="font-bold text-slate-900 text-base">Recent System Activity</h3>
          <p className="text-xs text-slate-500">AI logs & order execution timeline</p>
        </div>
        <Clock className="w-4 h-4 text-slate-400" />
      </div>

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
                  Amount: {act.amount}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

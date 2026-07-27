/**
 * @file components/common/EmptyStateComponent.tsx
 * Reusable Empty State Visual Component for Empty Lists or Queries.
 */

import React from 'react';
import { Inbox } from 'lucide-react';
import { Button } from '../ui/Button';

interface EmptyStateComponentProps {
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}

export const EmptyStateComponent: React.FC<EmptyStateComponentProps> = ({
  title = 'No Records Found',
  description = 'There are no items or analytical outputs available to display at this time.',
  actionLabel,
  onAction,
  icon,
}) => {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3 my-4">
      <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
        {icon || <Inbox className="w-6 h-6" />}
      </div>
      <div className="max-w-md mx-auto space-y-1">
        <h4 className="font-bold text-slate-800 text-sm">{title}</h4>
        <p className="text-xs text-slate-500 leading-relaxed">{description}</p>
      </div>
      {actionLabel && onAction && (
        <div className="pt-2">
          <Button variant="primary" size="sm" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
};

/**
 * @file components/common/ErrorComponent.tsx
 * Reusable Error State Display Component with Retry Handler.
 */

import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from '../ui/Button';

interface ErrorComponentProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export const ErrorComponent: React.FC<ErrorComponentProps> = ({
  title = 'System Error Encountered',
  message = 'Failed to load module data. Please verify network connectivity or backend API status.',
  onRetry,
}) => {
  return (
    <div className="bg-red-50/80 border border-red-200 rounded-2xl p-6 text-center space-y-3 max-w-lg mx-auto my-6">
      <div className="w-10 h-10 rounded-xl bg-red-100 text-red-600 flex items-center justify-center mx-auto">
        <AlertTriangle className="w-5 h-5" />
      </div>
      <div>
        <h4 className="font-bold text-red-900 text-sm">{title}</h4>
        <p className="text-xs text-red-600 mt-1">{message}</p>
      </div>
      {onRetry && (
        <div className="pt-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={onRetry}
            icon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Retry Action
          </Button>
        </div>
      )}
    </div>
  );
};

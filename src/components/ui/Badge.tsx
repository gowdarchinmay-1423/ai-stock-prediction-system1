/**
 * @file components/ui/Badge.tsx
 * Reusable Badge component for financial indicators, AI signals, and risk status.
 */

import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'buy' | 'sell' | 'hold' | 'primary' | 'secondary' | 'neutral' | 'warning' | 'info';
  size?: 'sm' | 'md';
  icon?: React.ReactNode;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'primary',
  size = 'sm',
  icon,
  className = '',
}) => {
  const variantStyles = {
    buy: 'bg-emerald-50 text-emerald-700 border-emerald-200/80 font-semibold',
    sell: 'bg-rose-50 text-rose-700 border-rose-200/80 font-semibold',
    hold: 'bg-amber-50 text-amber-700 border-amber-200/80 font-semibold',
    primary: 'bg-blue-50 text-blue-700 border-blue-200/80 font-semibold',
    secondary: 'bg-slate-100 text-slate-800 border-slate-200 font-semibold',
    neutral: 'bg-slate-50 text-slate-600 border-slate-200',
    warning: 'bg-orange-50 text-orange-700 border-orange-200',
    info: 'bg-sky-50 text-sky-700 border-sky-200',
  };

  const sizeStyles = {
    sm: 'text-[11px] px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border whitespace-nowrap font-medium tracking-tight ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
    </span>
  );
};

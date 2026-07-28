/**
 * @file utils/formatters.ts
 * Utility formatting functions for currency, percentages, numbers, and dates.
 */

export const formatCurrency = (amount: number | undefined | null, currency: string = 'INR'): string => {
  const numericAmount = typeof amount === 'number' ? amount : Number(amount || 0);
  const isINR = !currency || currency.toUpperCase() === 'INR';
  const locale = isINR ? 'en-IN' : 'en-US';
  const curr = isINR ? 'INR' : currency;

  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: curr,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(numericAmount);
  } catch (e) {
    return `₹${numericAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
};

export const formatPercent = (value: number, includeSign: boolean = true): string => {
  const formatted = Math.abs(value).toFixed(2);
  if (!includeSign) return `${formatted}%`;
  const sign = value > 0 ? '+' : value < 0 ? '-' : '';
  return `${sign}${formatted}%`;
};

export const formatNumber = (val: number, decimals: number = 2): string => {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(val);
};

export const formatDate = (dateString: string | Date): string => {
  const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
  if (isNaN(date.getTime())) return String(dateString);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
};

export const formatMarketCap = (cap: number | string | undefined | null, currency: string = 'INR'): string => {
  if (cap === undefined || cap === null) return '—';

  let numericVal: number | null = null;

  if (typeof cap === 'number') {
    numericVal = cap;
  } else if (typeof cap === 'string') {
    const trimmed = cap.trim();
    if (!trimmed || trimmed === '—') return '—';
    const parsed = Number(trimmed);
    if (!isNaN(parsed) && parsed > 0) {
      numericVal = parsed;
    } else {
      const isINR = !currency || currency.toUpperCase() === 'INR';
      const prefix = isINR ? '₹' : '$';
      if (!trimmed.startsWith('₹') && !trimmed.startsWith('$') && !trimmed.startsWith('Rs')) {
        return `${prefix}${trimmed}`;
      }
      return trimmed;
    }
  }

  if (numericVal !== null && !isNaN(numericVal) && numericVal > 0) {
    const isINR = !currency || currency.toUpperCase() === 'INR';
    const prefix = isINR ? '₹' : '$';
    if (isINR) {
      if (numericVal >= 1e12) return `${prefix}${(numericVal / 1e12).toFixed(2)}T`;
      if (numericVal >= 1e7) return `${prefix}${(numericVal / 1e7).toFixed(2)}Cr`;
      if (numericVal >= 1e5) return `${prefix}${(numericVal / 1e5).toFixed(2)}L`;
      return `${prefix}${numericVal.toLocaleString('en-IN')}`;
    } else {
      if (numericVal >= 1e12) return `${prefix}${(numericVal / 1e12).toFixed(2)}T`;
      if (numericVal >= 1e9) return `${prefix}${(numericVal / 1e9).toFixed(2)}B`;
      if (numericVal >= 1e6) return `${prefix}${(numericVal / 1e6).toFixed(2)}M`;
      return `${prefix}${numericVal.toLocaleString('en-US')}`;
    }
  }

  return '—';
};

export const formatTimeAgo = (dateString: string | Date): string => {
  const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) return 'Just now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  return `${Math.floor(diffInSeconds / 86400)}d ago`;
};

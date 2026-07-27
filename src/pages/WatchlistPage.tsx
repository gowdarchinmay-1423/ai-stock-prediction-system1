/**
 * @file pages/WatchlistPage.tsx
 * Real User Stock Watchlist Page with Supabase Database Persistence.
 */

import React, { useState, useEffect, useCallback } from 'react';
import { AppLayout } from '../components/layout/AppLayout';
import { PlaceholderCard } from '../components/ui/PlaceholderCard';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { PageRoute, StockItem } from '../types';
import { useAuth } from '../contexts/AuthContext';
import watchlistRepository from '../services/db/watchlistRepository';
import stockService from '../services/stockService';
import {
  Eye,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  Trash2,
  LineChart,
  Loader2,
  AlertCircle,
  BookmarkPlus,
  RefreshCw,
} from 'lucide-react';

interface Props {
  onNavigate: (route: PageRoute) => void;
}

export const WatchlistPage: React.FC<Props> = ({ onNavigate }) => {
  const { user } = useAuth();

  const [watchlist, setWatchlist] = useState<StockItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [filterSignal, setFilterSignal] = useState<'ALL' | 'BUY' | 'HOLD' | 'SELL'>('ALL');
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [newSymbol, setNewSymbol] = useState<string>('');
  const [addError, setAddError] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState<boolean>(false);
  const [deletingSymbol, setDeletingSymbol] = useState<string | null>(null);

  const fetchWatchlist = useCallback(async () => {
    if (!user?.id) {
      setWatchlist([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const items = await watchlistRepository.getWatchlist(user.id);
      setWatchlist(items);
    } catch (err: any) {
      console.error('[WatchlistPage] Error fetching user watchlist:', err);
      setError(err.message || 'Failed to load watchlist from database.');
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    fetchWatchlist();
  }, [fetchWatchlist]);

  const handleAddStock = async () => {
    if (!user?.id) {
      setAddError('You must be logged in to modify your watchlist.');
      return;
    }

    const trimmedSymbol = newSymbol.trim().toUpperCase();
    if (!trimmedSymbol) {
      setAddError('Please enter a ticker symbol.');
      return;
    }

    // Duplicate check
    const isDuplicate = watchlist.some((s) => s.symbol.toUpperCase() === trimmedSymbol);
    if (isDuplicate) {
      setAddError('This stock is already in your watchlist.');
      return;
    }

    setIsAdding(true);
    setAddError(null);

    try {
      const resolvedStock = await stockService.getStockDetails(trimmedSymbol);
      if (!resolvedStock || !resolvedStock.name || resolvedStock.price === undefined) {
        setAddError(
          `Unable to resolve market data for ticker '${trimmedSymbol}'. Please enter a valid stock symbol (e.g., RELIANCE, TCS, INFY, HDFCBANK, SBIN, ITC).`
        );
        setIsAdding(false);
        return;
      }

      await watchlistRepository.addToWatchlist(user.id, resolvedStock);
      await fetchWatchlist();

      setNewSymbol('');
      setAddError(null);
      setIsAddModalOpen(false);
    } catch (err: any) {
      console.error('[WatchlistPage] Error adding stock:', err);
      setAddError(err.message || 'Failed to add stock to watchlist.');
    } finally {
      setIsAdding(false);
    }
  };

  const handleRemoveStock = async (symbol: string) => {
    if (!user?.id) return;
    setDeletingSymbol(symbol);

    try {
      await watchlistRepository.removeFromWatchlist(user.id, symbol);
      await fetchWatchlist();
    } catch (err: any) {
      console.error('[WatchlistPage] Error removing stock:', err);
    } finally {
      setDeletingSymbol(null);
    }
  };

  const filteredWatchlist = watchlist.filter((stock) => {
    if (filterSignal === 'ALL') return true;
    return stock.aiSignal === filterSignal;
  });

  return (
    <AppLayout currentRoute="watchlist" onNavigate={onNavigate}>
      <PlaceholderCard
        title="Tracked Stocks & AI Sentiment Watchlist"
        category="Watchlist Module"
        description="Personalized stock monitoring list stored securely in database, with price updates, AI sentiment signals, and analysis links."
        icon={<Eye className="w-6 h-6" />}
      >
        {/* Filter Toolbar & Add Button */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold text-slate-500 uppercase">Filter AI Signal:</span>
            {(['ALL', 'BUY', 'HOLD', 'SELL'] as const).map((sig) => (
              <button
                key={sig}
                onClick={() => setFilterSignal(sig)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  filterSignal === sig
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {sig}
              </button>
            ))}
          </div>

          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              setAddError(null);
              setIsAddModalOpen(true);
            }}
            icon={<Plus className="w-4 h-4" />}
          >
            Add Stock to Watchlist
          </Button>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center p-12 bg-white rounded-xl border border-slate-200 shadow-2xs mb-6">
            <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-3" />
            <p className="text-xs font-medium text-slate-600">Loading your watchlist from database...</p>
          </div>
        )}

        {/* Error State */}
        {!isLoading && error && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl mb-6 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs text-rose-800 font-medium">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={fetchWatchlist}
              icon={<RefreshCw className="w-3.5 h-3.5" />}
            >
              Retry
            </Button>
          </div>
        )}

        {/* Empty Watchlist State */}
        {!isLoading && !error && watchlist.length === 0 && (
          <div className="flex flex-col items-center justify-center p-12 bg-white rounded-xl border border-slate-200 shadow-2xs mb-6 text-center">
            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-3 text-slate-400">
              <BookmarkPlus className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 mb-1">No stocks in your watchlist yet.</h3>
            <p className="text-xs text-slate-500 mb-4 max-w-sm">
              Start building your personalized stock monitor list to track real-time signals and AI recommendations.
            </p>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setAddError(null);
                setIsAddModalOpen(true);
              }}
              icon={<Plus className="w-4 h-4" />}
            >
              Add Your First Stock
            </Button>
          </div>
        )}

        {/* Filtered Empty State */}
        {!isLoading && !error && watchlist.length > 0 && filteredWatchlist.length === 0 && (
          <div className="p-8 text-center bg-white rounded-xl border border-slate-200 shadow-2xs mb-6">
            <p className="text-xs font-semibold text-slate-600">
              No stocks in your watchlist match the signal filter <span className="font-bold text-blue-600">"{filterSignal}"</span>.
            </p>
            <button
              onClick={() => setFilterSignal('ALL')}
              className="mt-2 text-xs font-bold text-blue-600 hover:underline"
            >
              Show All Stocks
            </button>
          </div>
        )}

        {/* Watchlist Table */}
        {!isLoading && !error && filteredWatchlist.length > 0 && (
          <div className="overflow-x-auto bg-white rounded-xl border border-slate-200 shadow-2xs mb-6">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
                <tr>
                  <th className="p-3.5">Asset / Company</th>
                  <th className="p-3.5">Price</th>
                  <th className="p-3.5">24h Change</th>
                  <th className="p-3.5">Market Cap</th>
                  <th className="p-3.5">AI Model Signal</th>
                  <th className="p-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredWatchlist.map((stock) => {
                  const isPositive = stock.change >= 0;
                  const isDeletingThis = deletingSymbol === stock.symbol;

                  return (
                    <tr key={stock.symbol} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-3.5 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-slate-900 text-white font-bold text-xs flex items-center justify-center shrink-0">
                          {stock.symbol.slice(0, 3)}
                        </div>
                        <div>
                          <span className="font-bold text-slate-900 block">{stock.symbol}</span>
                          <span className="text-[11px] text-slate-400">{stock.name}</span>
                        </div>
                      </td>
                      <td className="p-3.5 font-extrabold text-slate-900">${stock.price.toFixed(2)}</td>
                      <td className="p-3.5">
                        <span
                          className={`inline-flex items-center gap-0.5 font-bold ${
                            isPositive ? 'text-emerald-600' : 'text-rose-600'
                          }`}
                        >
                          {isPositive ? (
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          ) : (
                            <ArrowDownRight className="w-3.5 h-3.5" />
                          )}
                          {isPositive ? '+' : ''}
                          {stock.changePercent}%
                        </span>
                      </td>
                      <td className="p-3.5 text-slate-600">{stock.marketCap}</td>
                      <td className="p-3.5">
                        {stock.aiSignal && (
                          <Badge
                            variant={
                              stock.aiSignal === 'BUY'
                                ? 'buy'
                                : stock.aiSignal === 'SELL'
                                ? 'sell'
                                : 'hold'
                            }
                            size="sm"
                          >
                            {stock.aiSignal} ({stock.aiConfidence}%)
                          </Badge>
                        )}
                      </td>
                      <td className="p-3.5 text-right space-x-1.5">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onNavigate('stock-details')}
                          icon={<LineChart className="w-3.5 h-3.5 text-blue-600" />}
                        >
                          Details
                        </Button>

                        <button
                          onClick={() => handleRemoveStock(stock.symbol)}
                          disabled={isDeletingThis}
                          title="Remove from watchlist"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors inline-flex items-center justify-center"
                        >
                          {isDeletingThis ? (
                            <Loader2 className="w-4 h-4 animate-spin text-rose-600" />
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Add Stock Modal */}
        <Modal
          isOpen={isAddModalOpen}
          onClose={() => {
            if (!isAdding) {
              setIsAddModalOpen(false);
              setAddError(null);
            }
          }}
          title="Add Symbol to Watchlist"
        >
          <div className="space-y-4">
            <p className="text-xs text-slate-600 leading-snug">
              Search stock ticker symbols to add to your persistent user watchlist.
            </p>

            {addError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 font-medium flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{addError}</span>
              </div>
            )}

            <input
              type="text"
              placeholder="e.g. GOOGL, AMD, META, NVDA, TSLA"
              value={newSymbol}
              onChange={(e) => {
                setNewSymbol(e.target.value);
                if (addError) setAddError(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !isAdding) {
                  handleAddStock();
                }
              }}
              disabled={isAdding}
              className="w-full p-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none disabled:bg-slate-100"
            />

            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setIsAddModalOpen(false);
                  setAddError(null);
                }}
                disabled={isAdding}
              >
                Cancel
              </Button>

              <Button
                variant="primary"
                size="sm"
                onClick={handleAddStock}
                disabled={isAdding}
                icon={isAdding ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
              >
                {isAdding ? 'Adding...' : 'Add Symbol'}
              </Button>
            </div>
          </div>
        </Modal>
      </PlaceholderCard>
    </AppLayout>
  );
};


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
import { PageRoute, StockItem, StockSearchResult, RealPredictionResponse } from '../types';
import { useAuth } from '../contexts/AuthContext';
import watchlistRepository from '../services/db/watchlistRepository';
import stockService from '../services/stockService';
import predictionService from '../services/predictionService';
import { formatCurrency, formatMarketCap } from '../utils/formatters';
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
  Search,
  BrainCircuit,
} from 'lucide-react';

interface Props {
  onNavigate: (route: PageRoute) => void;
}

export const WatchlistPage: React.FC<Props> = ({ onNavigate }) => {
  const { user } = useAuth();

  const [watchlist, setWatchlist] = useState<StockItem[]>([]);
  const [predictions, setPredictions] = useState<Record<string, RealPredictionResponse | null>>({});
  const [loadingPredictions, setLoadingPredictions] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [filterSignal, setFilterSignal] = useState<'ALL' | 'BUY' | 'HOLD' | 'SELL'>('ALL');
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [newSymbol, setNewSymbol] = useState<string>('');
  const [addError, setAddError] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState<boolean>(false);
  const [deletingSymbol, setDeletingSymbol] = useState<string | null>(null);

  // Search autocomplete states
  const [searchResults, setSearchResults] = useState<StockSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState<boolean>(false);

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

      // Fetch live AI predictions for all stocks in the watchlist
      if (items.length > 0) {
        setLoadingPredictions(true);
        Promise.allSettled(
          items.map(async (item) => {
            const cleanSym = item.symbol.toUpperCase().replace(/\.(NS|BO)$/, '');
            try {
              const pred = await predictionService.getPrediction(cleanSym, 30);
              return { symbol: cleanSym, prediction: pred };
            } catch {
              return { symbol: cleanSym, prediction: null };
            }
          })
        ).then((results) => {
          const newPreds: Record<string, RealPredictionResponse | null> = {};
          results.forEach((r) => {
            if (r.status === 'fulfilled' && r.value) {
              newPreds[r.value.symbol] = r.value.prediction;
            }
          });
          setPredictions((prev) => ({ ...prev, ...newPreds }));
          setLoadingPredictions(false);
        });
      }

      // Hydrate / enrich stock market cap and live pricing for any items missing marketCap or with stale data
      if (items.length > 0) {
        Promise.all(
          items.map(async (item) => {
            try {
              const liveDetails = await stockService.getStockDetails(item.symbol);
              if (liveDetails) {
                // Prioritize live rawMarketCap formatted or liveDetails.marketCap over stale/null DB values
                const apiRawMarketCap = liveDetails.rawMarketCap;
                const apiFormattedMarketCap = liveDetails.marketCap && liveDetails.marketCap !== '—'
                  ? liveDetails.marketCap
                  : formatMarketCap(apiRawMarketCap, liveDetails.currency || 'INR');

                const dbMarketCap = item.marketCap;
                const finalDisplayedMarketCap = (apiFormattedMarketCap && apiFormattedMarketCap !== '—')
                  ? apiFormattedMarketCap
                  : (dbMarketCap && dbMarketCap !== '—')
                  ? dbMarketCap
                  : '—';

                // Diagnostic log as requested
                console.log(
                  `[Watchlist MarketCap]\nsymbol=${item.symbol}\ndbMarketCap=${dbMarketCap}\napiRawMarketCap=${apiRawMarketCap}\napiFormattedMarketCap=${apiFormattedMarketCap}\nfinalDisplayedMarketCap=${finalDisplayedMarketCap}`
                );

                const updatedItem: StockItem = {
                  ...item,
                  price: liveDetails.price || item.price,
                  change: liveDetails.change !== undefined ? liveDetails.change : item.change,
                  changePercent: liveDetails.changePercent !== undefined ? liveDetails.changePercent : item.changePercent,
                  marketCap: finalDisplayedMarketCap,
                  rawMarketCap: apiRawMarketCap,
                  volume: (liveDetails.volume && liveDetails.volume !== '—') ? liveDetails.volume : item.volume,
                  sector: liveDetails.sector || item.sector,
                  currency: liveDetails.currency || item.currency,
                };

                // Update Supabase if marketCap was missing or updated in DB
                if (user?.id && finalDisplayedMarketCap !== '—' && dbMarketCap !== finalDisplayedMarketCap) {
                  watchlistRepository.updateWatchlistItem(user.id, updatedItem).catch((err) => {
                    console.warn(`[WatchlistPage] Failed to update hydrated market_cap in DB for '${item.symbol}':`, err);
                  });
                }

                return updatedItem;
              }
            } catch (e) {
              console.warn(`[WatchlistPage] Could not fetch live market details for '${item.symbol}':`, e);
            }
            return item;
          })
        ).then((enrichedItems) => {
          setWatchlist((currentList) =>
            currentList.map((cur) => {
              const enriched = enrichedItems.find((e) => e.symbol.toUpperCase() === cur.symbol.toUpperCase());
              return enriched || cur;
            })
          );
        });
      }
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

  // Debounced stock symbol / company name live search
  useEffect(() => {
    const query = newSymbol.trim();
    if (query.length < 2) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    const timer = setTimeout(async () => {
      try {
        const results = await stockService.searchStocks(query);
        setSearchResults(results);
      } catch (err) {
        console.error('[WatchlistPage] Search error:', err);
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [newSymbol]);

  const handleAddStock = async (overrideQuery?: string) => {
    if (!user?.id) {
      setAddError('You must be logged in to modify your watchlist.');
      return;
    }

    const query = (overrideQuery || newSymbol).trim();
    if (!query) {
      setAddError('Please enter a stock symbol or company name.');
      return;
    }

    setIsAdding(true);
    setAddError(null);
    setSearchResults([]);

    let resolvedStock: StockItem | null = null;
    let targetTicker = query.toUpperCase();

    // Step 1: Attempt direct stock details lookup for exact symbol match (e.g., RELIANCE, TCS)
    try {
      resolvedStock = await stockService.getStockDetails(targetTicker);
    } catch {
      // If direct symbol lookup fails, fall through to search endpoint
      resolvedStock = null;
    }

    // Step 2: If direct lookup failed, search backend by query string (e.g. company name "Angel One")
    if (!resolvedStock) {
      try {
        const searchMatches = await stockService.searchStocks(query);
        if (searchMatches && searchMatches.length > 0) {
          // Find best candidate
          const exactDisplayMatch = searchMatches.find(
            (m) => (m.displaySymbol || m.symbol).toUpperCase() === query.toUpperCase()
          );
          const nameMatch = searchMatches.find(
            (m) => m.name && m.name.toLowerCase().includes(query.toLowerCase())
          );
          const bestCandidate = exactDisplayMatch || nameMatch || searchMatches[0];

          targetTicker = (bestCandidate.displaySymbol || bestCandidate.symbol).replace(/\.(NS|BO)$/, '').toUpperCase();
          resolvedStock = await stockService.getStockDetails(targetTicker);
        }
      } catch (searchErr: any) {
        console.error('[WatchlistPage] Search fallback error:', searchErr);
      }
    }

    // Step 3: Check if stock was resolved successfully
    if (!resolvedStock || !resolvedStock.name || resolvedStock.price === undefined) {
      setAddError(
        `Unable to resolve market data for '${query}'. Please enter a valid stock symbol or company name (e.g., RELIANCE, TCS, INFY, Angel One, HDFC Bank).`
      );
      setIsAdding(false);
      return;
    }

    // Step 4: Duplicate check
    const isDuplicate = watchlist.some((s) => s.symbol.toUpperCase() === resolvedStock!.symbol.toUpperCase());
    if (isDuplicate) {
      setAddError(`Stock '${resolvedStock.symbol}' is already in your watchlist.`);
      setIsAdding(false);
      return;
    }

    // Step 5: Persist resolved stock item to Supabase database
    try {
      await watchlistRepository.addToWatchlist(user.id, resolvedStock);
    } catch (dbErr: any) {
      console.error('[WatchlistPage] Database error adding stock to watchlist:', dbErr);
      setAddError(
        `Market data resolved for '${resolvedStock.symbol}', but failed to save to watchlist database: ${dbErr.message || 'Database error.'}`
      );
      setIsAdding(false);
      return;
    }

    // Step 6: Refresh watchlist from database and close modal
    try {
      await fetchWatchlist();
      setNewSymbol('');
      setSearchResults([]);
      setAddError(null);
      setIsAddModalOpen(false);
    } catch (refreshErr: any) {
      console.error('[WatchlistPage] Error refreshing watchlist:', refreshErr);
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
    const cleanSym = stock.symbol.toUpperCase().replace(/\.(NS|BO)$/, '');
    const pred = predictions[cleanSym];
    if (pred && pred.status === 'SUCCESS' && pred.signal) {
      return pred.signal === filterSignal;
    }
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
                      <td className="p-3.5 font-extrabold text-slate-900">{formatCurrency(stock.price, stock.currency || 'INR')}</td>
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
                      <td className="p-3.5 text-slate-700 font-semibold">{formatMarketCap(stock.marketCap, stock.currency || 'INR')}</td>
                      <td className="p-3.5">
                        {(() => {
                          const cleanSym = stock.symbol.toUpperCase().replace(/\.(NS|BO)$/, '');
                          const pred = predictions[cleanSym];

                          if (pred && pred.status === 'SUCCESS' && pred.signal) {
                            const returnPct = pred.predictedReturnPercent !== undefined ? pred.predictedReturnPercent : null;
                            const sign = returnPct !== null && returnPct >= 0 ? '+' : '';
                            const formattedReturn = returnPct !== null ? `${sign}${returnPct.toFixed(2)}%` : '';

                            return (
                              <button
                                onClick={() => {
                                  sessionStorage.setItem('selected_prediction_symbol', cleanSym);
                                  onNavigate('prediction');
                                }}
                                className="inline-flex items-center gap-1.5 focus:outline-hidden cursor-pointer group"
                                title={`Predicted Change: ${formattedReturn} (30D forecast). Click to open AI Prediction page.`}
                              >
                                <Badge
                                  variant={
                                    pred.signal === 'BUY'
                                      ? 'buy'
                                      : pred.signal === 'SELL'
                                      ? 'sell'
                                      : 'hold'
                                  }
                                  size="sm"
                                  className="group-hover:opacity-85 transition-opacity font-bold"
                                >
                                  <BrainCircuit className="w-3.5 h-3.5" />
                                  {pred.signal} {formattedReturn ? `(${formattedReturn})` : ''}
                                </Badge>
                              </button>
                            );
                          }

                          if (loadingPredictions && !pred) {
                            return (
                              <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 font-medium">
                                <Loader2 className="w-3 h-3 animate-spin text-blue-500" />
                                Checking AI...
                              </span>
                            );
                          }

                          return (
                            <button
                              onClick={() => {
                                sessionStorage.setItem('selected_prediction_symbol', cleanSym);
                                onNavigate('prediction');
                              }}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-300 transition-colors border border-slate-200 cursor-pointer"
                              title={`No trained LSTM model found for ${cleanSym}. Click to train and analyze.`}
                            >
                              <BrainCircuit className="w-3.5 h-3.5 text-slate-400" />
                              Analyze
                            </button>
                          );
                        })()}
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
              setSearchResults([]);
            }
          }}
          title="Add Stock to Watchlist"
        >
          <div className="space-y-4">
            <p className="text-xs text-slate-600 leading-snug">
              Search by company name or stock ticker (e.g., Angel One, RELIANCE, TCS, INFY, HDFC Bank) to add to your watchlist.
            </p>

            {addError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 font-medium flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{addError}</span>
              </div>
            )}

            <div className="relative">
              <div className="relative flex items-center">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                <input
                  type="text"
                  placeholder="e.g. Angel One, RELIANCE, TCS, INFY, HDFCBANK"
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
                  className="w-full pl-9 pr-8 p-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none disabled:bg-slate-100"
                />
                {isSearching && (
                  <Loader2 className="w-4 h-4 text-blue-600 animate-spin absolute right-3 pointer-events-none" />
                )}
              </div>

              {/* Autocomplete suggestions dropdown */}
              {searchResults.length > 0 && !isAdding && (
                <div className="absolute left-0 right-0 top-full mt-1.5 max-h-52 overflow-y-auto border border-slate-200 rounded-xl divide-y divide-slate-100 bg-white shadow-xl z-50">
                  <div className="px-3 py-1.5 bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Matching Results ({searchResults.length})
                  </div>
                  {searchResults.map((item) => {
                    const cleanSymbol = (item.displaySymbol || item.symbol).replace(/\.(NS|BO)$/, '');
                    return (
                      <button
                        key={item.symbol}
                        type="button"
                        onClick={() => {
                          setNewSymbol(cleanSymbol);
                          setSearchResults([]);
                          handleAddStock(cleanSymbol);
                        }}
                        className="w-full px-3 py-2.5 hover:bg-blue-50/80 text-left flex items-center justify-between text-xs transition-colors group"
                      >
                        <div className="truncate pr-2">
                          <span className="font-extrabold text-slate-900 mr-2 group-hover:text-blue-700">
                            {cleanSymbol}
                          </span>
                          <span className="text-slate-600 text-[11px] truncate">{item.name}</span>
                        </div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase bg-slate-100 px-1.5 py-0.5 rounded shrink-0">
                          {item.exchange || 'NSE'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setIsAddModalOpen(false);
                  setAddError(null);
                  setSearchResults([]);
                }}
                disabled={isAdding}
              >
                Cancel
              </Button>

              <Button
                variant="primary"
                size="sm"
                onClick={() => handleAddStock()}
                disabled={isAdding}
                icon={isAdding ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
              >
                {isAdding ? 'Adding...' : 'Add Stock'}
              </Button>
            </div>
          </div>
        </Modal>
      </PlaceholderCard>
    </AppLayout>
  );
};


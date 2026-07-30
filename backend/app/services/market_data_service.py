"""
Market Data Service using yfinance for Real Indian & Global Stock Market Data.
"""

import math
import logging
import yfinance as yf
import pandas as pd
from typing import Optional, List, Dict, Any, Tuple, Union
from app.models.stock import StockDetails, HistoricalDataPoint, StockSearchResult, StockIndex

logger = logging.getLogger("market_data_service")

# Common Indian NSE tickers database for fast search and normalization
POPULAR_INDIAN_STOCKS: Dict[str, Dict[str, str]] = {
    "RELIANCE": {"name": "Reliance Industries Ltd.", "exchange": "NSE", "sector": "Energy"},
    "TCS": {"name": "Tata Consultancy Services Ltd.", "exchange": "NSE", "sector": "Technology"},
    "INFY": {"name": "Infosys Ltd.", "exchange": "NSE", "sector": "Technology"},
    "HDFCBANK": {"name": "HDFC Bank Ltd.", "exchange": "NSE", "sector": "Financial Services"},
    "SBIN": {"name": "State Bank of India", "exchange": "NSE", "sector": "Financial Services"},
    "ICICIBANK": {"name": "ICICI Bank Ltd.", "exchange": "NSE", "sector": "Financial Services"},
    "BHARTIARTL": {"name": "Bharti Airtel Ltd.", "exchange": "NSE", "sector": "Telecommunications"},
    "ITC": {"name": "ITC Ltd.", "exchange": "NSE", "sector": "Consumer Goods"},
    "KOTAKBANK": {"name": "Kotak Mahindra Bank Ltd.", "exchange": "NSE", "sector": "Financial Services"},
    "LT": {"name": "Larsen & Toubro Ltd.", "exchange": "NSE", "sector": "Construction"},
    "HINDUNILVR": {"name": "Hindustan Unilever Ltd.", "exchange": "NSE", "sector": "Consumer Goods"},
    "AXISBANK": {"name": "Axis Bank Ltd.", "exchange": "NSE", "sector": "Financial Services"},
    "TATAMOTORS": {"name": "Tata Motors Ltd.", "exchange": "NSE", "sector": "Automotive"},
    "MARUTI": {"name": "Maruti Suzuki India Ltd.", "exchange": "NSE", "sector": "Automotive"},
    "SUNPHARMA": {"name": "Sun Pharmaceutical Industries Ltd.", "exchange": "NSE", "sector": "Healthcare"},
    "BAJFINANCE": {"name": "Bajaj Finance Ltd.", "exchange": "NSE", "sector": "Financial Services"},
    "HCLTECH": {"name": "HCL Technologies Ltd.", "exchange": "NSE", "sector": "Technology"},
    "ASIANPAINT": {"name": "Asian Paints Ltd.", "exchange": "NSE", "sector": "Consumer Goods"},
    "WIPRO": {"name": "Wipro Ltd.", "exchange": "NSE", "sector": "Technology"},
    "TITAN": {"name": "Titan Company Ltd.", "exchange": "NSE", "sector": "Consumer Goods"},
    "ULTRACEMCO": {"name": "UltraTech Cement Ltd.", "exchange": "NSE", "sector": "Construction"},
    "POWERGRID": {"name": "Power Grid Corporation of India", "exchange": "NSE", "sector": "Utilities"},
    "NTPC": {"name": "NTPC Ltd.", "exchange": "NSE", "sector": "Utilities"},
    "TATASTEEL": {"name": "Tata Steel Ltd.", "exchange": "NSE", "sector": "Basic Materials"},
    "M&M": {"name": "Mahindra & Mahindra Ltd.", "exchange": "NSE", "sector": "Automotive"},
    "ADANIENT": {"name": "Adani Enterprises Ltd.", "exchange": "NSE", "sector": "Industrials"},
    "ADANIPORTS": {"name": "Adani Ports and SEZ Ltd.", "exchange": "NSE", "sector": "Industrials"},
    "COALINDIA": {"name": "Coal India Ltd.", "exchange": "NSE", "sector": "Energy"},
    "ONGC": {"name": "Oil & Natural Gas Corporation Ltd.", "exchange": "NSE", "sector": "Energy"},
    "ANGELONE": {"name": "Angel One Ltd.", "exchange": "NSE", "sector": "Financial Services"},
    "BEL": {"name": "Bharat Electronics Ltd.", "exchange": "NSE", "sector": "Industrials"},
    "HAL": {"name": "Hindustan Aeronautics Ltd.", "exchange": "NSE", "sector": "Industrials"},
    "TATAPOWER": {"name": "Tata Power Company Ltd.", "exchange": "NSE", "sector": "Utilities"},
    "ZOMATO": {"name": "Zomato Ltd.", "exchange": "NSE", "sector": "Consumer Cyclical"},
    "PAYTM": {"name": "One97 Communications Ltd. (Paytm)", "exchange": "NSE", "sector": "Technology"},
    "JIOFIN": {"name": "Jio Financial Services Ltd.", "exchange": "NSE", "sector": "Financial Services"},
    "DLF": {"name": "DLF Ltd.", "exchange": "NSE", "sector": "Real Estate"},
    "IRCTC": {"name": "Indian Railway Catering and Tourism Corp.", "exchange": "NSE", "sector": "Consumer Services"},
    "BHEL": {"name": "Bharat Heavy Electricals Ltd.", "exchange": "NSE", "sector": "Industrials"},
    "PIDILITIND": {"name": "Pidilite Industries Ltd.", "exchange": "NSE", "sector": "Basic Materials"},
    "GRASIM": {"name": "Grasim Industries Ltd.", "exchange": "NSE", "sector": "Basic Materials"},
    "TECHM": {"name": "Tech Mahindra Ltd.", "exchange": "NSE", "sector": "Technology"},
    "INDUSINDBK": {"name": "IndusInd Bank Ltd.", "exchange": "NSE", "sector": "Financial Services"},
}

class MarketDataService:
    @staticmethod
    def resolve_symbol_ticker(raw_symbol: str) -> Tuple[str, Any]:
        """
        Normalize symbol and attempt Indian NSE suffix (.NS) first.
        If provided explicitly with .NS or .BO or starts with ^, preserve.
        Returns (resolved_symbol, yf.Ticker instance).
        """
        clean = raw_symbol.strip().upper()
        if not clean:
            raise ValueError("Symbol cannot be empty.")

        # Preserved suffixes or index markers
        if clean.endswith(".NS") or clean.endswith(".BO") or clean.startswith("^"):
            return clean, yf.Ticker(clean)

        # 1. Fast match in known Indian equities dictionary
        if clean in POPULAR_INDIAN_STOCKS:
            nse_symbol = f"{clean}.NS"
            return nse_symbol, yf.Ticker(nse_symbol)

        # 2. Attempt NSE candidate with 5d history check
        nse_candidate = f"{clean}.NS"
        ticker_nse = yf.Ticker(nse_candidate)
        try:
            hist = ticker_nse.history(period="5d")
            if not hist.empty and len(hist) > 0:
                return nse_candidate, ticker_nse
        except Exception as e:
            logger.debug(f"NSE 5d history check failed for {nse_candidate}: {e}")

        # 3. Attempt NSE candidate with 1mo history check
        try:
            hist = ticker_nse.history(period="1mo")
            if not hist.empty and len(hist) > 0:
                return nse_candidate, ticker_nse
        except Exception as e:
            logger.debug(f"NSE 1mo history check failed for {nse_candidate}: {e}")

        # Fallback to raw symbol (e.g. US stock or global ticker)
        ticker_raw = yf.Ticker(clean)
        return clean, ticker_raw

    @staticmethod
    def format_market_cap(val: Optional[float], currency: str = "INR") -> str:
        if not val or math.isnan(val) or val <= 0:
            return "—"
        symbol_prefix = "₹" if currency == "INR" else "$"
        if currency == "INR":
            if val >= 1e12:
                return f"{symbol_prefix}{val / 1e12:.2f}T"
            elif val >= 1e7:
                return f"{symbol_prefix}{val / 1e7:.2f}Cr"
            elif val >= 1e5:
                return f"{symbol_prefix}{val / 1e5:.2f}L"
            else:
                return f"{symbol_prefix}{val:,.0f}"
        else:
            if val >= 1e12:
                return f"{symbol_prefix}{val / 1e12:.2f}T"
            elif val >= 1e9:
                return f"{symbol_prefix}{val / 1e9:.2f}B"
            elif val >= 1e6:
                return f"{symbol_prefix}{val / 1e6:.2f}M"
            else:
                return f"{symbol_prefix}{val:,.0f}"

    @staticmethod
    def format_volume(val: Optional[Union[int, float]]) -> str:
        if not val or math.isnan(val) or val <= 0:
            return "—"
        val = float(val)
        if val >= 1e7:
            return f"{val / 1e7:.2f}Cr"
        elif val >= 1e6:
            return f"{val / 1e6:.2f}M"
        elif val >= 1e3:
            return f"{val / 1e3:.1f}K"
        return f"{int(val):,}"

    def get_stock_details(self, raw_symbol: str) -> Optional[StockDetails]:
        """
        Fetch real stock details using yfinance.
        Normalizes Indian stocks automatically (e.g. RELIANCE -> RELIANCE.NS).
        Uses price history as primary validity check with resilient metadata enrichment.
        """
        user_symbol = raw_symbol or ""
        clean_symbol = user_symbol.strip().upper()
        if not clean_symbol:
            logger.warning("[Stock Details] Empty symbol requested")
            return None

        try:
            resolved_symbol, ticker = self.resolve_symbol_ticker(clean_symbol)
        except Exception as res_err:
            logger.error(f"[Stock Details] Failed to resolve symbol '{user_symbol}': {res_err}")
            return None

        # 1. Primary validity check: Fetch price history across multiple fallbacks & periods
        hist = pd.DataFrame()
        active_symbol = resolved_symbol
        active_ticker = ticker

        candidates_to_try = [resolved_symbol]
        clean_no_suffix = resolved_symbol.replace(".NS", "").replace(".BO", "")
        if resolved_symbol.endswith(".NS"):
            candidates_to_try.extend([f"{clean_no_suffix}.BO", clean_no_suffix])
        elif resolved_symbol.endswith(".BO"):
            candidates_to_try.extend([f"{clean_no_suffix}.NS", clean_no_suffix])
        else:
            candidates_to_try.extend([f"{clean_no_suffix}.NS", f"{clean_no_suffix}.BO"])

        seen_cand = set()
        dedup_candidates = []
        for c in candidates_to_try:
            if c not in seen_cand:
                seen_cand.add(c)
                dedup_candidates.append(c)

        hist_5d_rows = 0
        hist_1mo_rows = 0

        for cand_sym in dedup_candidates:
            cand_ticker = yf.Ticker(cand_sym) if cand_sym != resolved_symbol else ticker
            for p in ["5d", "1mo", "3mo", "1d"]:
                try:
                    h = cand_ticker.history(period=p)
                    if h is not None and not h.empty and len(h) > 0:
                        hist = h
                        active_symbol = cand_sym
                        active_ticker = cand_ticker
                        if p == "5d":
                            hist_5d_rows = len(h)
                        elif p == "1mo":
                            hist_1mo_rows = len(h)
                        break
                except Exception as h_err:
                    logger.warning(f"[Stock Details] History period={p} error for {cand_sym}: {h_err}")
            if not hist.empty:
                break

        if hist.empty:
            logger.warning(
                f"[Stock Details Failed] user_symbol='{user_symbol}' normalized='{clean_symbol}' "
                f"yahoo_symbol='{resolved_symbol}' history_status='EMPTY' metadata_status='N/A'"
            )
            return None

        history_status = f"SUCCESS ({len(hist)} rows)"

        # Calculate price and change from history
        try:
            valid_closes = hist["Close"].dropna()
            valid_closes = valid_closes[valid_closes > 0]
            if valid_closes.empty:
                logger.warning(f"[Stock Details Failed] No valid positive close prices for {active_symbol}")
                return None

            price = float(valid_closes.iloc[-1])
            if len(valid_closes) >= 2:
                prev_close = float(valid_closes.iloc[-2])
            else:
                prev_close = price

            change = round(price - prev_close, 2)
            change_percent = round((change / prev_close) * 100, 2) if prev_close else 0.0
            latest_row = hist.iloc[-1]
        except Exception as price_err:
            logger.error(
                f"[Stock Details Failed] Price parsing error for {active_symbol}: {price_err}",
                exc_info=True
            )
            return None

        # Diagnostic Stock Resolution Log
        logger.info(
            f"[Stock Resolution]\ninput={user_symbol}\nnormalized={clean_symbol}\nresolved={active_symbol}\nhistory5d={hist_5d_rows}\nhistory1mo={hist_1mo_rows}\nprice={price}\nresult=SUCCESS"
        )

        # 2. Secondary enrichment: Metadata from active_ticker.info and active_ticker.fast_info
        info: Dict[str, Any] = {}
        info_status = "NOT_LOADED"
        try:
            raw_info = active_ticker.info
            if isinstance(raw_info, dict) and raw_info:
                info = raw_info
                info_status = "LOADED"
            else:
                info_status = "EMPTY"
        except Exception as info_err:
            info_status = f"FAILED ({type(info_err).__name__}: {info_err})"
            logger.warning(f"[Stock Details] ticker.info failed for {resolved_symbol}: {info_err}")

        # Safe helper to extract values from ticker.fast_info regardless of underlying object type
        def get_fast_val(fast_obj: Any, keys: List[str]) -> Any:
            if fast_obj is None:
                return None
            for k in keys:
                # 1. Attribute access (e.g. fast_info.market_cap)
                val = getattr(fast_obj, k, None)
                if val is not None:
                    return val
                # 2. Dict .get() method if present
                if hasattr(fast_obj, "get"):
                    try:
                        val = fast_obj.get(k)
                        if val is not None:
                            return val
                    except Exception:
                        pass
                # 3. Direct item access [k] if present
                try:
                    val = fast_obj[k]
                    if val is not None:
                        return val
                except Exception:
                    pass
            return None

        fast_info_obj = None
        fast_info_status = "NOT_LOADED"
        try:
            fast_info_obj = active_ticker.fast_info
            if fast_info_obj is not None:
                fast_info_status = "LOADED"
            else:
                fast_info_status = "EMPTY"
        except Exception as fast_err:
            fast_info_status = f"FAILED ({type(fast_err).__name__}: {fast_err})"
            logger.warning(f"[Stock Details] ticker.fast_info failed for {active_symbol}: {fast_err}")

        metadata_status = f"info={info_status}, fast_info={fast_info_status}"

        # Determine currency & exchange
        if active_symbol.endswith(".NS"):
            currency = "INR"
            exchange = "NSE"
        elif active_symbol.endswith(".BO"):
            currency = "INR"
            exchange = "BSE"
        else:
            c = get_fast_val(fast_info_obj, ["currency"]) or info.get("currency") or "USD"
            currency = str(c).upper()
            e = get_fast_val(fast_info_obj, ["exchange"]) or info.get("exchange") or "US"
            exchange = str(e).upper()

        # Company Name
        clean_ticker_name = active_symbol.replace(".NS", "").replace(".BO", "")
        pop_info = POPULAR_INDIAN_STOCKS.get(clean_ticker_name, {})
        name = info.get("longName") or info.get("shortName") or pop_info.get("name") or clean_ticker_name

        # Sector
        sector = info.get("sector") or pop_info.get("sector") or "General"

        # Safe float helper
        def safe_float(val: Any) -> Optional[float]:
            if val is None:
                return None
            try:
                f = float(val)
                return None if math.isnan(f) or math.isinf(f) else f
            except (ValueError, TypeError):
                return None

        # Helper for shares outstanding calculation
        def get_shares_outstanding() -> Tuple[Optional[float], str]:
            # 1. Try active_ticker.get_shares_full()
            try:
                sf = active_ticker.get_shares_full()
                if sf is not None:
                    if hasattr(sf, "dropna"):
                        valid_sf = sf.dropna()
                        if len(valid_sf) > 0:
                            v = safe_float(valid_sf.iloc[-1])
                            if v and v > 0:
                                return v, "get_shares_full"
            except Exception as sf_err:
                logger.debug(f"[Shares] active_ticker.get_shares_full failed for {active_symbol}: {sf_err}")

            # 2. Try active_ticker.shares
            try:
                s_df = active_ticker.shares
                if s_df is not None and hasattr(s_df, "empty") and not s_df.empty:
                    last_row = s_df.iloc[-1]
                    if hasattr(last_row, "dropna"):
                        valid_vals = last_row.dropna()
                        if not valid_vals.empty:
                            v = safe_float(valid_vals.iloc[-1])
                            if v and v > 0:
                                return v, "active_ticker.shares"
            except Exception as s_err:
                logger.debug(f"[Shares] active_ticker.shares failed for {active_symbol}: {s_err}")

            # 3. Try fast_info shares
            try:
                v = safe_float(get_fast_val(fast_info_obj, ["shares", "shares_outstanding", "sharesOutstanding", "implied_shares_outstanding"]))
                if v and v > 0:
                    return v, "fast_info.shares"
            except Exception as fi_err:
                logger.debug(f"[Shares] fast_info shares failed for {resolved_symbol}: {fi_err}")

            # 4. Try info shares
            if info:
                try:
                    for k in ["sharesOutstanding", "shares", "impliedSharesOutstanding"]:
                        v = safe_float(info.get(k))
                        if v and v > 0:
                            return v, f"info.{k}"
                except Exception as info_s_err:
                    logger.debug(f"[Shares] info shares failed for {resolved_symbol}: {info_s_err}")

            return None, "unavailable"

        # Market Cap Hierarchy:
        # 1. fast_info (market_cap / marketCap)
        # 2. info (marketCap / market_cap)
        # 3. Calculation: price * shares (from get_shares_full, ticker.shares, fast_info, or info)
        market_cap_raw = safe_float(get_fast_val(fast_info_obj, ["market_cap", "marketCap"]))
        mcap_source = "fast_info" if market_cap_raw else None

        if not market_cap_raw and info:
            market_cap_raw = safe_float(info.get("marketCap")) or safe_float(info.get("market_cap"))
            if market_cap_raw:
                mcap_source = "info"

        shares_source = "none"
        if not market_cap_raw and price > 0:
            shares_val, shares_source = get_shares_outstanding()
            if shares_val and shares_val > 0:
                market_cap_raw = price * shares_val
                mcap_source = f"calculated (price={price} * shares={shares_val} via {shares_source})"

        if not market_cap_raw:
            mcap_source = "unavailable"

        market_cap_val = round(market_cap_raw, 2) if market_cap_raw else None
        market_cap_str = self.format_market_cap(market_cap_val, currency)

        logger.info(
            f"[MarketCap Log] symbol='{user_symbol}' yahoo='{resolved_symbol}' price={price} "
            f"fast_info_mcap={get_fast_val(fast_info_obj, ['market_cap'])} info_mcap={info.get('marketCap') if info else None} "
            f"shares_source='{shares_source}' source='{mcap_source}' final_rawMarketCap={market_cap_val}"
        )

        # Day High / Low
        day_high = (
            safe_float(get_fast_val(fast_info_obj, ["day_high", "dayHigh"]))
            or safe_float(info.get("dayHigh"))
            or safe_float(latest_row.get("High"))
        )
        day_low = (
            safe_float(get_fast_val(fast_info_obj, ["day_low", "dayLow"]))
            or safe_float(info.get("dayLow"))
            or safe_float(latest_row.get("Low"))
        )

        # 52 Week High / Low
        high_52 = (
            safe_float(get_fast_val(fast_info_obj, ["year_high", "yearHigh", "fiftyTwoWeekHigh"]))
            or safe_float(info.get("fiftyTwoWeekHigh"))
        )
        low_52 = (
            safe_float(get_fast_val(fast_info_obj, ["year_low", "yearLow", "fiftyTwoWeekLow"]))
            or safe_float(info.get("fiftyTwoWeekLow"))
        )

        # Volume
        raw_vol = (
            safe_float(get_fast_val(fast_info_obj, ["last_volume", "lastVolume", "volume"]))
            or safe_float(info.get("volume"))
            or safe_float(latest_row.get("Volume"))
        )
        volume_str = self.format_volume(raw_vol)

        # PE Ratio
        pe = safe_float(info.get("trailingPE")) or safe_float(info.get("forwardPE"))

        clean_display_symbol = clean_ticker_name if currency == "INR" else resolved_symbol

        logger.info(
            f"[Stock Details Success] user_symbol='{user_symbol}' normalized='{clean_symbol}' "
            f"yahoo_symbol='{resolved_symbol}' price={price} market_cap={market_cap_val} ({mcap_source}) "
            f"history_status='{history_status}' metadata_status='{metadata_status}'"
        )

        return StockDetails(
            symbol=clean_display_symbol,
            raw_symbol=resolved_symbol,
            name=name,
            price=round(price, 2),
            change=change,
            changePercent=change_percent,
            marketCap=market_cap_val if market_cap_val is not None else market_cap_str,
            rawMarketCap=market_cap_val,
            sector=sector,
            currency=currency,
            exchange=exchange,
            previousClose=round(prev_close, 2),
            dayHigh=round(day_high, 2) if day_high is not None else None,
            dayLow=round(day_low, 2) if day_low is not None else None,
            high52Week=round(high_52, 2) if high_52 is not None else None,
            low52Week=round(low_52, 2) if low_52 is not None else None,
            volume=volume_str,
            rawVolume=int(raw_vol) if raw_vol is not None else None,
            peRatio=round(pe, 2) if pe is not None else None,
        )

    def get_historical_data(self, raw_symbol: str, period: str = "1y", interval: str = "1d") -> List[HistoricalDataPoint]:
        """
        Fetch OHLCV historical data using yfinance.
        """
        try:
            resolved_symbol, ticker = self.resolve_symbol_ticker(raw_symbol)
            hist = ticker.history(period=period, interval=interval)
            
            if hist.empty:
                return []

            points: List[HistoricalDataPoint] = []
            for idx, row in hist.iterrows():
                try:
                    date_str = str(idx.strftime("%Y-%m-%d") if hasattr(idx, "strftime") else idx)
                    open_p = round(float(row["Open"]), 2)
                    high_p = round(float(row["High"]), 2)
                    low_p = round(float(row["Low"]), 2)
                    close_p = round(float(row["Close"]), 2)
                    vol = int(row["Volume"]) if "Volume" in row and not math.isnan(row["Volume"]) else 0

                    if not (math.isnan(close_p) or close_p <= 0):
                        points.append(
                            HistoricalDataPoint(
                                date=date_str,
                                open=open_p,
                                high=high_p,
                                low=low_p,
                                close=close_p,
                                volume=vol,
                            )
                        )
                except Exception as row_err:
                    logger.debug(f"Error parsing history row: {row_err}")
                    continue

            return points
        except Exception as e:
            logger.error(f"Error fetching historical data for {raw_symbol}: {e}", exc_info=True)
            return []

    def get_historical_data_df(self, raw_symbol: str, period: str = "5y") -> Tuple[pd.DataFrame, str]:
        """
        Fetch OHLCV historical DataFrame directly for ML feature computation.
        Returns (DataFrame, resolved_symbol).
        """
        try:
            resolved_symbol, ticker = self.resolve_symbol_ticker(raw_symbol)
            hist = pd.DataFrame()
            
            for p in [period, "5y", "2y", "1y", "max"]:
                try:
                    h = ticker.history(period=p, interval="1d")
                    if h is not None and not h.empty and len(h) >= 60:
                        hist = h
                        break
                except Exception as h_err:
                    logger.warning(f"Failed to fetch history for '{resolved_symbol}' with period='{p}': {h_err}")
            
            if hist.empty:
                return pd.DataFrame(), resolved_symbol

            # Clean columns
            req_cols = ["Open", "High", "Low", "Close", "Volume"]
            for col in req_cols:
                if col not in hist.columns:
                    raise ValueError(f"Missing column '{col}' in yfinance DataFrame for '{resolved_symbol}'")
            
            clean_df = hist[req_cols].dropna().copy()
            return clean_df, resolved_symbol
        except Exception as e:
            logger.error(f"Error fetching historical DataFrame for '{raw_symbol}': {e}", exc_info=True)
            return pd.DataFrame(), raw_symbol

    def search_stocks(self, query: str) -> List[StockSearchResult]:
        """
        Search stock tickers prioritizing Indian NSE stocks.
        """
        q = query.strip().upper()
        if not q:
            return []

        results: List[StockSearchResult] = []

        # 1. Check popular Indian stocks
        for sym, meta in POPULAR_INDIAN_STOCKS.items():
            if q in sym or q in meta["name"].upper():
                results.append(
                    StockSearchResult(
                        symbol=f"{sym}.NS",
                        displaySymbol=sym,
                        name=meta["name"],
                        exchange="NSE",
                        type="EQUITY",
                    )
                )

        # 2. Search via yfinance if query not found or to expand results
        try:
            yf_search = yf.Search(q)
            yf_quotes = getattr(yf_search, "quotes", []) or []
            for quote in yf_quotes:
                sym = quote.get("symbol", "")
                if not sym:
                    continue
                # Avoid duplicate
                if any(r.symbol == sym or r.displaySymbol == sym for r in results):
                    continue

                exch = quote.get("exchange", "NSE" if sym.endswith(".NS") else "US")
                disp = sym.replace(".NS", "").replace(".BO", "") if sym.endswith((".NS", ".BO")) else sym
                short_name = quote.get("shortname") or quote.get("longname") or disp
                
                results.append(
                    StockSearchResult(
                        symbol=sym,
                        displaySymbol=disp,
                        name=short_name,
                        exchange=exch,
                        type=quote.get("quoteType", "EQUITY"),
                    )
                )
        except Exception as e:
            logger.debug(f"yfinance search error for '{query}': {e}")

        return results[:15]

    def get_market_indices(self) -> List[StockIndex]:
        """
        Retrieve live values for primary Indian market indices.
        """
        indices_map = [
            {"symbol": "^NSEI", "name": "NIFTY 50"},
            {"symbol": "^BSESN", "name": "SENSEX"},
            {"symbol": "^NSEBANK", "name": "NIFTY BANK"},
            {"symbol": "^CNXIT", "name": "NIFTY IT"},
        ]

        output: List[StockIndex] = []

        for item in indices_map:
            try:
                sym = item["symbol"]
                ticker = yf.Ticker(sym)
                hist = ticker.history(period="5d")
                if hist.empty:
                    continue
                
                latest_row = hist.iloc[-1]
                price = round(float(latest_row["Close"]), 2)
                prev_close = round(float(hist.iloc[-2]["Close"]), 2) if len(hist) >= 2 else price
                
                change = round(price - prev_close, 2)
                change_pct = round((change / prev_close) * 100, 2) if prev_close else 0.0

                output.append(
                    StockIndex(
                        symbol=sym,
                        name=item["name"],
                        price=price,
                        change=change,
                        changePercent=change_pct,
                    )
                )
            except Exception as e:
                logger.error(f"Error fetching index {item['symbol']}: {e}")

        return output

market_data_service = MarketDataService()

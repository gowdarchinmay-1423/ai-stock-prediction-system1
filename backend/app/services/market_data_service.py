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

        # Default priority: attempt NSE Indian stock first
        nse_candidate = f"{clean}.NS"
        ticker_nse = yf.Ticker(nse_candidate)
        
        try:
            hist = ticker_nse.history(period="1d")
            if not hist.empty and len(hist) > 0:
                return nse_candidate, ticker_nse
        except Exception as e:
            logger.debug(f"NSE history check failed for {nse_candidate}: {e}")

        # Fallback to raw symbol (e.g. US stock or index)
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
        """
        try:
            resolved_symbol, ticker = self.resolve_symbol_ticker(raw_symbol)
            hist = ticker.history(period="5d")
            
            if hist.empty:
                logger.warning(f"No market data history found for symbol {raw_symbol} (resolved as {resolved_symbol})")
                return None

            # Get pricing from history
            latest_row = hist.iloc[-1]
            price = float(latest_row["Close"])
            
            if math.isnan(price) or price <= 0:
                return None

            if len(hist) >= 2:
                prev_close = float(hist.iloc[-2]["Close"])
            else:
                prev_close = price

            if math.isnan(prev_close) or prev_close <= 0:
                prev_close = price

            change = round(price - prev_close, 2)
            change_percent = round((change / prev_close) * 100, 2) if prev_close else 0.0

            # Get metadata from ticker.info or fast_info
            info = {}
            try:
                info = ticker.info or {}
            except Exception as e:
                logger.warning(f"Could not load ticker.info for {resolved_symbol}: {e}")

            fast_info = {}
            try:
                fast_info = ticker.fast_info or {}
            except Exception as e:
                logger.warning(f"Could not load ticker.fast_info for {resolved_symbol}: {e}")

            # Determine currency & exchange
            if resolved_symbol.endswith(".NS"):
                currency = "INR"
                exchange = "NSE"
            elif resolved_symbol.endswith(".BO"):
                currency = "INR"
                exchange = "BSE"
            else:
                currency = str(fast_info.get("currency") or info.get("currency") or "USD").upper()
                exchange = str(fast_info.get("exchange") or info.get("exchange") or "US").upper()

            # Company Name
            clean_ticker_name = resolved_symbol.replace(".NS", "").replace(".BO", "")
            pop_info = POPULAR_INDIAN_STOCKS.get(clean_ticker_name, {})
            name = info.get("longName") or info.get("shortName") or pop_info.get("name") or clean_ticker_name

            # Sector
            sector = info.get("sector") or pop_info.get("sector") or "General"

            # Market Cap
            market_cap_raw = fast_info.get("market_cap") or info.get("marketCap")
            if market_cap_raw and math.isnan(market_cap_raw):
                market_cap_raw = None
            market_cap_str = self.format_market_cap(market_cap_raw, currency)

            # Day High / Low
            day_high = fast_info.get("day_high") or (float(latest_row["High"]) if "High" in latest_row else None)
            day_low = fast_info.get("day_low") or (float(latest_row["Low"]) if "Low" in latest_row else None)
            
            # 52 Week High / Low
            high_52 = fast_info.get("year_high") or info.get("fiftyTwoWeekHigh")
            low_52 = fast_info.get("year_low") or info.get("fiftyTwoWeekLow")

            # Volume
            raw_vol = fast_info.get("last_volume") or (int(latest_row["Volume"]) if "Volume" in latest_row else None)
            volume_str = self.format_volume(raw_vol)

            # PE Ratio
            pe = info.get("trailingPE") or info.get("forwardPE")
            if pe and math.isnan(pe):
                pe = None

            clean_display_symbol = clean_ticker_name if currency == "INR" else resolved_symbol

            return StockDetails(
                symbol=clean_display_symbol,
                raw_symbol=resolved_symbol,
                name=name,
                price=round(price, 2),
                change=change,
                changePercent=change_percent,
                marketCap=market_cap_str,
                rawMarketCap=float(market_cap_raw) if market_cap_raw else None,
                sector=sector,
                currency=currency,
                exchange=exchange,
                previousClose=round(prev_close, 2),
                dayHigh=round(day_high, 2) if day_high and not math.isnan(day_high) else None,
                dayLow=round(day_low, 2) if day_low and not math.isnan(day_low) else None,
                high52Week=round(high_52, 2) if high_52 and not math.isnan(high_52) else None,
                low52Week=round(low_52, 2) if low_52 and not math.isnan(low_52) else None,
                volume=volume_str,
                rawVolume=int(raw_vol) if raw_vol and not math.isnan(raw_vol) else None,
                peRatio=round(pe, 2) if pe else None,
            )
        except Exception as e:
            logger.error(f"Error retrieving stock details for {raw_symbol}: {e}", exc_info=True)
            return None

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

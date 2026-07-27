"""
FastAPI Router for Stock Market Endpoints.
"""

from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional
from app.models.stock import StockDetails, HistoricalDataPoint, StockSearchResult, StockIndex
from app.services.market_data_service import market_data_service

router = APIRouter(prefix="/api/v1/stocks", tags=["Stocks"])

@router.get("/search", response_model=List[StockSearchResult])
def search_stocks(q: str = Query(..., min_length=1, description="Search query string for stock ticker or name")):
    """
    Search stock ticker symbols with priority given to Indian NSE stocks.
    """
    return market_data_service.search_stocks(q)

@router.get("/indices", response_model=List[StockIndex])
def get_market_indices():
    """
    Retrieve real-time data for major Indian indices (NIFTY 50, SENSEX, NIFTY BANK, NIFTY IT).
    """
    return market_data_service.get_market_indices()

@router.get("/{symbol}", response_model=StockDetails)
def get_stock_details(symbol: str):
    """
    Retrieve live market details for a given stock symbol.
    Normalizes Indian stocks automatically (e.g. RELIANCE -> RELIANCE.NS).
    """
    details = market_data_service.get_stock_details(symbol)
    if not details:
        raise HTTPException(
            status_code=404,
            detail=f"Stock symbol '{symbol}' not found or no market data available."
        )
    return details

@router.get("/{symbol}/history", response_model=List[HistoricalDataPoint])
def get_stock_history(
    symbol: str,
    period: str = Query("1y", description="Time period: 1d, 5d, 1mo, 3mo, 6mo, 1y, 2y, 5y, max"),
    interval: str = Query("1d", description="Time interval: 1m, 5m, 15m, 1d, 1wk, 1mo"),
):
    """
    Retrieve historical OHLCV data for stock charts and ML analysis.
    """
    history = market_data_service.get_historical_data(symbol, period=period, interval=interval)
    if not history:
        raise HTTPException(
            status_code=404,
            detail=f"No historical market data found for symbol '{symbol}' with period '{period}'."
        )
    return history

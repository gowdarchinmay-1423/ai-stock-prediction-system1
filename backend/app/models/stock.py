"""
Pydantic Models for Stock Market Data API.
"""

from pydantic import BaseModel, Field
from typing import Optional, List, Union

class StockDetails(BaseModel):
    symbol: str
    raw_symbol: str
    name: str
    price: float
    change: float
    changePercent: float
    marketCap: Optional[Union[float, int, str]] = None
    rawMarketCap: Optional[float] = None
    sector: Optional[str] = "General"
    currency: Optional[str] = "INR"
    exchange: Optional[str] = "NSE"
    previousClose: Optional[float] = None
    dayHigh: Optional[float] = None
    dayLow: Optional[float] = None
    high52Week: Optional[float] = None
    low52Week: Optional[float] = None
    volume: Optional[Union[str, int, float]] = "—"
    rawVolume: Optional[int] = None
    peRatio: Optional[float] = None

class HistoricalDataPoint(BaseModel):
    date: str
    open: float
    high: float
    low: float
    close: float
    volume: int

class StockSearchResult(BaseModel):
    symbol: str
    displaySymbol: str
    name: str
    exchange: str
    type: str = "EQUITY"

class StockIndex(BaseModel):
    symbol: str
    name: str
    price: float
    change: float
    changePercent: float

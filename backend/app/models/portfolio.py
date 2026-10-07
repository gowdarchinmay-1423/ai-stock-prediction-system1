"""
Pydantic Models for Portfolio Asset Allocation and Markowitz Optimization.
"""

from pydantic import BaseModel, Field
from typing import List, Optional, Dict

class PortfolioOptimizeRequest(BaseModel):
    capital: float = Field(..., gt=0, description="Total capital in INR to allocate (e.g. 100000)")
    risk_profile: str = Field("moderate", description="Risk profile: 'conservative', 'moderate', or 'aggressive'")
    symbols: List[str] = Field(..., min_items=1, description="List of stock symbols to include in optimization")

class StockAllocation(BaseModel):
    symbol: str
    weight: float = Field(..., description="Normalized portfolio weight between 0.0 and 1.0")
    allocation: float = Field(..., description="Allocated amount in INR")
    expectedReturn: float = Field(..., description="LSTM 30-day predicted return percent")
    currentPrice: Optional[float] = None
    sector: Optional[str] = "Equity"

class PortfolioSummary(BaseModel):
    totalCapital: float
    expectedReturnPercent: float
    expectedReturn30dPercent: float
    expectedAnnualizedReturnPercent: float
    expectedVolatilityPercent: float
    sharpeRatio: float
    diversificationScore: int

class PortfolioOptimizationResponse(BaseModel):
    status: str
    summary: PortfolioSummary
    allocations: List[StockAllocation]
    covarianceMatrix: Optional[Dict[str, Dict[str, float]]] = None
    message: Optional[str] = None

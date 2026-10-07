"""
Pydantic Models for Real Portfolio Risk Analysis and Scenario Stress Testing.
"""

from pydantic import BaseModel, Field
from typing import List, Optional

class StockWeight(BaseModel):
    symbol: str = Field(..., description="Stock symbol (e.g. 'TCS', 'INFY')")
    weight: float = Field(..., ge=0.0, le=1.0, description="Allocated weight (0.0 to 1.0)")

class RiskAnalyzeRequest(BaseModel):
    capital: float = Field(..., gt=0, description="Total portfolio capital in INR")
    allocations: List[StockWeight] = Field(..., min_items=1, description="List of stock allocations with positive weights")

class RiskMetrics(BaseModel):
    sharpeRatio: float = Field(..., description="Annualized portfolio Sharpe ratio (using 6.5% Indian 10y risk-free rate)")
    portfolioBeta: float = Field(..., description="Historical portfolio beta relative to NIFTY 50 (^NSEI)")
    maxDrawdownPercent: float = Field(..., description="Maximum peak-to-trough historical drawdown percent")
    var95Percent: float = Field(..., description="Historical 1-day Value at Risk (95% confidence) percent")
    var95Amount: float = Field(..., description="Historical 1-day Value at Risk (95% confidence) in INR")
    annualizedVolatilityPercent: float = Field(..., description="Annualized portfolio volatility percent")
    annualizedReturnPercent: Optional[float] = Field(None, description="Historical annualized portfolio return percent")

class RiskAssessment(BaseModel):
    riskScore: int = Field(..., ge=0, le=100, description="Calculated composite risk score from 0 (lower risk) to 100 (higher risk)")
    riskLevel: str = Field(..., description="Risk level classification: 'Low Risk', 'Moderate Risk', or 'High Risk'")
    methodologyNote: Optional[str] = Field(None, description="Explanation of composite risk score methodology")

class StressTestResult(BaseModel):
    name: str = Field(..., description="Scenario name")
    marketShockPercent: float = Field(..., description="Market shock percent in NIFTY 50")
    portfolioImpactPercent: float = Field(..., description="Estimated portfolio return impact percent")
    portfolioImpactAmount: float = Field(..., description="Estimated portfolio INR gain/loss")
    explanation: str = Field(..., description="Scenario rationale and beta sensitivity explanation")

class AnalyzedHolding(BaseModel):
    symbol: str
    weight: float
    allocationAmount: float
    assetBeta: Optional[float] = None
    annualizedVolatilityPercent: Optional[float] = None

class RiskAnalysisResponse(BaseModel):
    status: str
    capital: float
    metrics: RiskMetrics
    riskAssessment: RiskAssessment
    stressTests: List[StressTestResult]
    analyzedHoldings: List[AnalyzedHolding] = []
    message: Optional[str] = None

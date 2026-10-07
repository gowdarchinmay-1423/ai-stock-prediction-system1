"""
FastAPI Router for Real Quantitative Risk Analysis and Scenario Stress Testing Endpoints.
"""

from fastapi import APIRouter, HTTPException
from app.models.risk import RiskAnalyzeRequest, RiskAnalysisResponse
from app.services.risk_analysis_service import risk_analysis_service

router = APIRouter(prefix="/api/v1/risk", tags=["Risk Analysis"])

@router.post("/analyze", response_model=RiskAnalysisResponse)
def analyze_portfolio_risk_endpoint(request: RiskAnalyzeRequest):
    """
    Executes real quantitative risk analysis on the supplied portfolio allocations.
    
    Inputs:
    - capital: Total portfolio capital in INR (> 0)
    - allocations: List of stock allocations with positive weights
    
    Calculates from real historical NSE market data:
    - Aligned daily returns across portfolio assets and NIFTY 50 benchmark (^NSEI)
    - Annualized Portfolio Return and Volatility
    - Sharpe Ratio (using 6.5% Indian 10y risk-free rate)
    - Portfolio Beta relative to NIFTY 50
    - Maximum Historical Drawdown (MDD)
    - Historical 1-Day Value at Risk (VaR 95%) in percent and INR
    - Deterministic Beta-driven Scenario Stress Tests (-15% Shock, +15% Bull Rally, -25% Severe Stress)
    - Transparent Composite Risk Score (0-100) and Classification
    """
    try:
        allocations_data = [item.dict() for item in request.allocations]
        result = risk_analysis_service.analyze_portfolio_risk(
            capital=request.capital,
            allocations=allocations_data,
        )
        return RiskAnalysisResponse(**result)
    except ValueError as val_err:
        raise HTTPException(
            status_code=400,
            detail=str(val_err)
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to execute risk analysis: {str(e)}"
        )
